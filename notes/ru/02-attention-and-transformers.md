---
title: Scaled Dot-Product и Multi-Head Attention
part: neural
date: 2026-12-12
summary: Формулировка через Q, K, V, вывод масштабирования 1/√d_k, каузальная маска и минимальная реализация на PyTorch.
---

## Scaled Dot-Product Attention

Для матриц запросов $Q \in \mathbb{R}^{T_q \times d_k}$, ключей $K \in \mathbb{R}^{T_k \times d_k}$ и значений $V \in \mathbb{R}^{T_k \times d_v}$:

$$
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{Q K^T}{\sqrt{d_k}} + M\right) V,
$$

где $M \in \{0, -\infty\}^{T_q \times T_k}$ маскирует будущие позиции ($j > i$) в каузальных языковых моделях.

## Зачем делить на √dₖ

Если компоненты $q, k \in \mathbb{R}^{d_k}$ независимы со средним $0$ и дисперсией $1$, то для $s = q^T k$:

$$
\mathbb{E}[s] = 0, \qquad \operatorname{Var}(s) = \sum_{i=1}^{d_k} \mathbb{E}[q_i^2]\mathbb{E}[k_i^2] = d_k.
$$

Без масштабирования стандартное отклонение логитов растёт как $\sqrt{d_k}$, softmax уходит в насыщение, а градиенты затухают. Деление на $\sqrt{d_k}$ сохраняет $\operatorname{Var}(s / \sqrt{d_k}) = 1$.

## Минимальная реализация на PyTorch

```python
import math
import torch
import torch.nn as nn
import torch.nn.functional as F

class CausalSelfAttention(nn.Module):
    def __init__(self, d_model: int, n_heads: int):
        super().__init__()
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
        mask = torch.triu(torch.ones(T, T, device=x.device, dtype=torch.bool), diagonal=1)
        weights = F.softmax(scores.masked_fill(mask, float("-inf")), dim=-1)
        y = (weights @ v).transpose(1, 2).contiguous().view(B, T, C)
        return self.out(y)
```
