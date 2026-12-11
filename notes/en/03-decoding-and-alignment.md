---
title: Decoding, LoRA, and Preference Alignment
part: llm
date: 2026-12-12
summary: Temperature and Top-p sampling, low-rank adaptation with LoRA, and the DPO objective.
---

## Temperature and Nucleus (Top-p) sampling

Given next-token logits $z \in \mathbb{R}^V$, temperature scaling adjusts entropy via:

$$
P_\tau(v \mid x_{<t}) = \frac{\exp(z_v / \tau)}{\sum_{j=1}^{V} \exp(z_j / \tau)}.
$$

Nucleus (Top-p) sampling restricts decoding to the smallest token set $V^{(p)}$ whose cumulative probability reaches at least $p$, adapting the candidate pool size to local uncertainty.

## Low-Rank Adaptation (LoRA)

Instead of updating all parameters of a pretrained weight matrix $W_0 \in \mathbb{R}^{d \times k}$, LoRA freezes $W_0$ and learns a low-rank update of rank $r \ll \min(d, k)$:

$$
W = W_0 + \frac{\alpha}{r} B A, \qquad A \in \mathbb{R}^{r \times k}, \; B \in \mathbb{R}^{d \times r}.
$$

With Gaussian initialization on $A$ and $B = 0$, the update starts at zero and merges back into $W_0$ at inference with no extra latency.

## Direct Preference Optimization (DPO)

Given preferred and rejected completions $(y_w, y_l)$ for prompt $x$ and a reference policy $\pi_{\text{ref}}$, DPO removes the explicit reward model and optimizes:

$$
\mathcal{L}_{\text{DPO}}(\theta) = -\mathbb{E}_{(x, y_w, y_l)}\!\left[\log \sigma\!\left(\beta \log \frac{\pi_\theta(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \beta \log \frac{\pi_\theta(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right].
$$
