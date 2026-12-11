---
title: Scaled Dot-Product and Multi-Head Attention
date: 2026-12-11
summary: Q/K/V formulation, why we scale by 1/√d_k, causal masking, and a minimal PyTorch implementation.
---

## Scaled Dot-Product Attention

Given queries $Q \in \mathbb{R}^{T_q \times d_k}$, keys $K \in \mathbb{R}^{T_k \times d_k}$, and values $V \in \mathbb{R}^{T_k \times d_v}$, scaled dot-product attention computes a weighted sum of value vectors for each query:

$$
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{Q K^T}{\sqrt{d_k}} + M\right) V,
$$

where $\operatorname{softmax}$ is applied row-wise, and $M \in \{0, -\infty\}^{T_q \times T_k}$ is an optional mask. In autoregressive language models, $M_{ij} = -\infty$ for $j > i$ so position $i$ cannot attend to future tokens.

## Why divide by √dₖ

Assume the entries of $q, k \in \mathbb{R}^{d_k}$ are independent random variables with zero mean and unit variance: $\mathbb{E}[q_i] = \mathbb{E}[k_i] = 0$ and $\operatorname{Var}(q_i) = \operatorname{Var}(k_i) = 1$. For the dot product $s = q^T k = \sum_{i=1}^{d_k} q_i k_i$:

$$
\mathbb{E}[s] = 0, \qquad \operatorname{Var}(s) = \sum_{i=1}^{d_k} \mathbb{E}[q_i^2]\mathbb{E}[k_i^2] = d_k.
$$

Without scaling, the logit magnitude grows as $\sqrt{d_k}$. For large $d_k$, softmax saturates toward a one-hot distribution and its gradients vanish. Dividing by $\sqrt{d_k}$ keeps $\operatorname{Var}(s / \sqrt{d_k}) = 1$.

## Multi-Head Attention

Instead of running one attention block of width $d_{\text{model}}$, we project $X \in \mathbb{R}^{T \times d_{\text{model}}}$ into $h$ heads with $d_k = d_v = d_{\text{model}} / h$:

$$
\operatorname{head}_i = \operatorname{Attention}(X W_i^Q, X W_i^K, X W_i^V),
$$

$$
\operatorname{MHA}(X) = \operatorname{Concat}(\operatorname{head}_1, \dots, \operatorname{head}_h) W^O.
$$

> **Note.** Splitting into $h$ heads costs roughly the same FLOPs as a single full-width attention layer, while letting each head learn a different attention pattern (local context, syntax, coreference).

| Operation | Time (FLOPs) | Memory |
|---|---|---|
| Projections $Q, K, V, O$ | $O(T d_{\text{model}}^2)$ | $O(T d_{\text{model}})$ |
| Attention matrix $QK^T$ and $AV$ | $O(T^2 d_{\text{model}})$ | $O(h T^2)$ without FlashAttention |

## Minimal PyTorch implementation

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
