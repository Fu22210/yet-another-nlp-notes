---
title: Декодирование, LoRA и Alignment (DPO)
part: llm
date: 2026-12-12
summary: Температура и Top-p сэмплинг, малоранговая адаптация LoRA и функция потерь DPO.
---

## Температура и Nucleus (Top-p) сэмплинг

Для логитов следующего токена $z \in \mathbb{R}^V$ температура $\tau > 0$ регулирует энтропию распределения:

$$
P_\tau(v \mid x_{<t}) = \frac{\exp(z_v / \tau)}{\sum_{j=1}^{V} \exp(z_j / \tau)}.
$$

Nucleus (Top-p) сэмплинг ограничивает выбор минимальным множеством токенов $V^{(p)}$ с суммарной вероятностью не ниже $p$, автоматически подстраивая размер ядра под уверенность модели.

## Low-Rank Adaptation (LoRA)

Вместо обновления всей предобученной матрицы $W_0 \in \mathbb{R}^{d \times k}$ метод LoRA замораживает $W_0$ и обучает малоранговую поправку ранга $r \ll \min(d, k)$:

$$
W = W_0 + \frac{\alpha}{r} B A, \qquad A \in \mathbb{R}^{r \times k}, \; B \in \mathbb{R}^{d \times r}.
$$

При гауссовой инициализации $A$ и нулевой $B = 0$ модель стартует точно с $W_0$, а на инференсе поправка складывается с весами без дополнительных задержек.

## Direct Preference Optimization (DPO)

Для пар предпочтений $(y_w, y_l)$ на промпте $x$ и референсной политики $\pi_{\text{ref}}$ метод DPO обходится без отдельной reward-модели и минимизирует:

$$
\mathcal{L}_{\text{DPO}}(\theta) = -\mathbb{E}_{(x, y_w, y_l)}\!\left[\log \sigma\!\left(\beta \log \frac{\pi_\theta(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \beta \log \frac{\pi_\theta(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right].
$$
