---
title: Scaled Dot-Product and Multi-Head Attention
part: neural
date: 2026-12-12
summary: Q/K/V formulation, variance proof for 1/√d_k scaling, causal masking, and a minimal PyTorch layer.
---

## Scaled Dot-Product Attention

Given queries $Q \in \mathbb{R}^{T_q \times d_k}$, keys $K \in \mathbb{R}^{T_k \times d_k}$, and values $V \in \mathbb{R}^{T_k \times d_v}$:

$$
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{Q K^T}{\sqrt{d_k}} + M\right) V,
$$

where $M \in \{0, -\infty\}^{T_q \times T_k}$ masks future positions ($j > i$) in causal language models.

## Why divide by √dₖ

If the entries of $q, k \in \mathbb{R}^{d_k}$ are independent with mean $0$ and variance $1$, then $s = q^T k$ satisfies:

$$
\mathbb{E}[s] = 0, \qquad \operatorname{Var}(s) = \sum_{i=1}^{d_k} \mathbb{E}[q_i^2]\mathbb{E}[k_i^2] = d_k.
$$

Without scaling, logit standard deviation grows as $\sqrt{d_k}$ and pushes softmax into saturated regions with vanishing gradients. Dividing by $\sqrt{d_k}$ keeps $\operatorname{Var}(s / \sqrt{d_k}) = 1$.

## Minimal PyTorch implementation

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
