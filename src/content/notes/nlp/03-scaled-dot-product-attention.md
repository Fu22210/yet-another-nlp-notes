---
title: "Scaled Dot-Product и Multi-Head Attention"
part: transformers
order: 3
status: clean
updated: 2026-12-11
summary: "Механизм внимания через Q, K, V, вывод масштабирующего множителя 1/√d_k, каузальная маска, сложность и компактная реализация на PyTorch."
tags: ["attention", "mha", "transformers", "pytorch"]
---

## От бутылочного горлышка к вниманию

В классическом [Seq2Seq](/02-language-models-and-rnn/) весь вход сжимался в один вектор. Механизм внимания снимает это ограничение: на каждом шаге токен напрямую обращается ко всем доступным позициям последовательности и собирает их взвешенную сумму.

> [!definition] Scaled Dot-Product Attention
> Для матриц запросов $Q \in \mathbb{R}^{T_q \times d_k}$, ключей $K \in \mathbb{R}^{T_k \times d_k}$ и значений $V \in \mathbb{R}^{T_k \times d_v}$:
>
> $$
> \operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{Q K^T}{\sqrt{d_k}} + M\right) V,
> $$
>
> где $\operatorname{softmax}$ берётся построчно, а $M \in \{0, -\infty\}^{T_q \times T_k}$ — маска (в каузальном self-attention ставим $-\infty$ выше главной диагонали, чтобы токен $t$ не подглядывал в будущее $j > t$).

<figure class="diagram">
<svg viewBox="0 0 640 175" width="640" height="175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Схема Scaled Dot-Product Attention">
  <style>
    .n1 { fill: var(--diagram-box-1); stroke: var(--accent-matrices); stroke-width: 1.5; }
    .n2 { fill: var(--diagram-box-2); stroke: var(--accent-cv); stroke-width: 1.5; }
    .n3 { fill: var(--diagram-box-3); stroke: var(--accent-nlp); stroke-width: 1.5; }
    .txt { font-family: 'IBM Plex Sans', sans-serif; font-size: 13px; font-weight: 600; fill: var(--diagram-stroke); text-anchor: middle; }
    .sub { font-family: 'JetBrains Mono', monospace; font-size: 11px; fill: var(--diagram-muted); text-anchor: middle; }
    .arr { stroke: var(--diagram-muted); stroke-width: 1.5; fill: none; marker-end: url(#arrow-head); }
  </style>
  <defs>
    <marker id="arrow-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--diagram-muted)" />
    </marker>
  </defs>
  <rect x="18" y="20" width="76" height="36" rx="6" class="n3" />
  <text x="56" y="42" class="txt">Q (T×dₖ)</text>
  <rect x="18" y="72" width="76" height="36" rx="6" class="n2" />
  <text x="56" y="94" class="txt">K (T×dₖ)</text>
  <rect x="18" y="124" width="76" height="36" rx="6" class="n1" />
  <text x="56" y="146" class="txt">V (T×dᵥ)</text>
  <rect x="138" y="42" width="124" height="44" rx="6" class="n2" />
  <text x="200" y="61" class="txt">QKᵀ / √dₖ</text>
  <text x="200" y="77" class="sub">логиты T×T</text>
  <rect x="304" y="42" width="124" height="44" rx="6" class="n3" />
  <text x="366" y="61" class="txt">Mask + Softmax</text>
  <text x="366" y="77" class="sub">веса A (T×T)</text>
  <rect x="470" y="74" width="146" height="48" rx="6" class="n1" />
  <text x="543" y="95" class="txt">Output = A · V</text>
  <text x="543" y="112" class="sub">форма T×dᵥ</text>
  <path d="M 94 38 L 136 56" class="arr" />
  <path d="M 94 90 L 136 72" class="arr" />
  <path d="M 262 64 L 302 64" class="arr" />
  <path d="M 428 64 L 468 88" class="arr" />
  <path d="M 94 142 L 468 106" class="arr" />
</svg>
<figcaption>Поток тензоров в Scaled Dot-Product Attention. Вход V участвует только на финальном взвешенном суммировании.</figcaption>
</figure>

## Зачем делить на √dₖ

> [!proof] Расчёт дисперсии скалярного произведения
> Пусть компоненты векторов $q, k \in \mathbb{R}^{d_k}$ независимы, с нулевым средним и единичной дисперсией: $\mathbb{E}[q_i] = \mathbb{E}[k_i] = 0$, $\operatorname{Var}(q_i) = \operatorname{Var}(k_i) = 1$. Тогда для $s = q^T k = \sum_{i=1}^{d_k} q_i k_i$:
>
> $$
> \mathbb{E}[s] = 0, \qquad \operatorname{Var}(s) = \sum_{i=1}^{d_k} \operatorname{Var}(q_i k_i) = \sum_{i=1}^{d_k} \mathbb{E}[q_i^2]\mathbb{E}[k_i^2] = d_k.
> $$
>
> Без деления стандартное отклонение логитов растёт как $\sqrt{d_k}$. При большом $d_k$ softmax «заостряется» почти в one-hot вектор, а его градиенты затухают к нулю. Деление на $\sqrt{d_k}$ возвращает единичную дисперсию: $\operatorname{Var}(s / \sqrt{d_k}) = 1$.

## Multi-Head Attention (MHA)

Вход $X \in \mathbb{R}^{T \times d_{\text{model}}}$ проецируется в $h$ независимых голов меньшей размерности $d_k = d_v = d_{\text{model}} / h$:

$$
\operatorname{head}_i = \operatorname{Attention}(X W_i^Q, X W_i^K, X W_i^V),
$$
$$
\operatorname{MHA}(X) = \operatorname{Concat}(\operatorname{head}_1, \dots, \operatorname{head}_h) W^O.
$$

> [!intuition] Зачем несколько голов при той же цене по FLOPs
> Одна голова softmax может фокусироваться только на одном распределении весов для данного токена. Разбиение на $h$ голов позволяет одновременно отслеживать разные типы связей (синтаксис, кореференцию, локальное окно) практически за то же число операций, что и одна большая голова.

### Сложность и память

| Операция | Время (FLOPs) | Память |
|---|---|---|
| Линейные проекции $Q, K, V, O$ | $O(T d_{\text{model}}^2)$ | $O(T d_{\text{model}})$ |
| Матрица внимания $QK^T$ и умножение на $V$ | $O(T^2 d_{\text{model}})$ | $O(h T^2)$ (без FlashAttention) |

При длинных контекстах ($T \gg d_{\text{model}}$) квадратичный член $O(T^2)$ доминирует — отсюда мотивация для FlashAttention (тайлинг в SRAM без материализации $T \times T$ в HBM) и GQA/MQA, которые мы разбираем в [следующей главе про трансформеры](/04-transformer-architecture/).

## Минимальная реализация на PyTorch

```python
import math
import torch
import torch.nn as nn
import torch.nn.functional as F

class CausalSelfAttention(nn.Module):
    def __init__(self, d_model: int, n_heads: int):
        super().__init__()
        assert d_model % n_heads == 0
        self.n_heads = n_heads
        self.d_head = d_model // n_heads
        self.qkv = nn.Linear(d_model, 3 * d_model, bias=False)
        self.out = nn.Linear(d_model, d_model, bias=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        B, T, C = x.shape
        q, k, v = self.qkv(x).chunk(3, dim=-1)

        # (B, T, C) -> (B, n_heads, T, d_head)
        q = q.view(B, T, self.n_heads, self.d_head).transpose(1, 2)
        k = k.view(B, T, self.n_heads, self.d_head).transpose(1, 2)
        v = v.view(B, T, self.n_heads, self.d_head).transpose(1, 2)

        scores = (q @ k.transpose(-2, -1)) / math.sqrt(self.d_head)
        causal_mask = torch.triu(
            torch.ones(T, T, device=x.device, dtype=torch.bool), diagonal=1
        )
        scores = scores.masked_fill(causal_mask, float("-inf"))

        weights = F.softmax(scores, dim=-1)
        y = (weights @ v).transpose(1, 2).contiguous().view(B, T, C)
        return self.out(y)
```
