---
title: Scaled Dot-Product и Multi-Head Attention
date: 2026-12-11
summary: Формулировка через Q, K, V, вывод масштабирующего множителя 1/√d_k, каузальная маска и минимальная реализация на PyTorch.
---

## Scaled Dot-Product Attention

Для матриц запросов $Q \in \mathbb{R}^{T_q \times d_k}$, ключей $K \in \mathbb{R}^{T_k \times d_k}$ и значений $V \in \mathbb{R}^{T_k \times d_v}$ внимание со скалярным произведением вычисляет взвешенную сумму значений для каждого запроса:

$$
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{Q K^T}{\sqrt{d_k}} + M\right) V,
$$

где $\operatorname{softmax}$ применяется построчно, а $M \in \{0, -\infty\}^{T_q \times T_k}$ — опциональная маска. В авторегрессионных языковых моделях кладут $M_{ij} = -\infty$ при $j > i$, чтобы позиция $i$ не смотрела на будущие токены.

## Зачем делить на √dₖ

Пусть компоненты векторов $q, k \in \mathbb{R}^{d_k}$ независимы, с нулевым средним и единичной дисперсией: $\mathbb{E}[q_i] = \mathbb{E}[k_i] = 0$ и $\operatorname{Var}(q_i) = \operatorname{Var}(k_i) = 1$. Для скалярного произведения $s = q^T k = \sum_{i=1}^{d_k} q_i k_i$:

$$
\mathbb{E}[s] = 0, \qquad \operatorname{Var}(s) = \sum_{i=1}^{d_k} \mathbb{E}[q_i^2]\mathbb{E}[k_i^2] = d_k.
$$

Без масштабирования стандартное отклонение логитов растёт как $\sqrt{d_k}$. При большом $d_k$ softmax сходится почти к one-hot вектору, а градиенты затухают. Деление на $\sqrt{d_k}$ возвращает $\operatorname{Var}(s / \sqrt{d_k}) = 1$.

## Multi-Head Attention

Вместо одной головы внимания ширины $d_{\text{model}}$ проецируем вход $X \in \mathbb{R}^{T \times d_{\text{model}}}$ в $h$ подпространств с $d_k = d_v = d_{\text{model}} / h$:

$$
\operatorname{head}_i = \operatorname{Attention}(X W_i^Q, X W_i^K, X W_i^V),
$$

$$
\operatorname{MHA}(X) = \operatorname{Concat}(\operatorname{head}_1, \dots, \operatorname{head}_h) W^O.
$$

> **Примечание.** Разбиение на $h$ голов требует примерно столько же FLOPs, сколько одна полная голова, но позволяет разным головам параллельно отслеживать синтаксис, локальный контекст и дальние связи.

| Операция | Время (FLOPs) | Память |
|---|---|---|
| Проекции $Q, K, V, O$ | $O(T d_{\text{model}}^2)$ | $O(T d_{\text{model}})$ |
| Матрица внимания $QK^T$ и $AV$ | $O(T^2 d_{\text{model}})$ | $O(h T^2)$ без FlashAttention |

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

        q = q.view(B, T, self.n_heads, self.d_head).transpose(1, 2)
        k = k.view(B, T, self.n_heads, self.d_head).transpose(1, 2)
        v = v.view(B, T, self.n_heads, self.d_head).transpose(1, 2)

        scores = (q @ k.transpose(-2, -1)) / math.sqrt(self.d_head)
        mask = torch.triu(
            torch.ones(T, T, device=x.device, dtype=torch.bool), diagonal=1
        )
        scores = scores.masked_fill(mask, float("-inf"))

        weights = F.softmax(scores, dim=-1)
        y = (weights @ v).transpose(1, 2).contiguous().view(B, T, C)
        return self.out(y)
```
