---
title: "Адаптация LLM: SFT, LoRA и Alignment (RLHF / DPO)"
part: llm
order: 6
status: draft
updated: 2026-12-11
summary: "Черновой каркас по пост-обучению: маскирование лосса в SFT, малоранговые адаптеры LoRA и прямая оптимизация предпочтений DPO."
tags: ["sft", "lora", "dpo", "rlhf", "alignment"]
---

## От базовой языковой модели к ассистенту

После претрейна (next-token prediction на триллионах токенов) модель умеет хорошо продолжать тексты, но не следует инструкциям. Пост-обучение обычно состоит из двух этапов:
1. **Supervised Fine-Tuning (SFT):** дообучение на парах `(prompt, response)`.
2. **Preference Optimization / Alignment (RLHF, DPO, GRPO):** выравнивание модели по предпочтениям людей или проверяемым наградам.

## SFT и маскирование промпта

В SFT используется та же авторегрессионная кросс-энтропия, но лосс считается **только по токенам ответа** $y$ (на токенах промпта $x$ ставят `ignore_index = -100`):

$$
\mathcal{L}_{\text{SFT}}(\theta) = -\sum_{t=1}^{|y|} \log \pi_\theta(y_t \mid x, y_{<t}).
$$

## LoRA (Low-Rank Adaptation)

Полный fine-tuning всех весов $W_0 \in \mathbb{R}^{d \times k}$ требует много памяти на состояния оптимизатора (Adam хранит 2 момента на каждый обучаемый параметр). В **LoRA** замораживают $W_0$ и обучают малоранговую поправку ранга $r \ll \min(d, k)$:

$$
W = W_0 + \Delta W = W_0 + \frac{\alpha}{r} B A, \qquad A \in \mathbb{R}^{r \times k}, \; B \in \mathbb{R}^{d \times r}.
$$

> [!note] Инициализация LoRA
> Матрицу $A$ инициализируют гауссовым шумом $\mathcal{N}(0, \sigma^2)$, а матрицу $B$ — **нулями**. Тогда в начале обучения $\Delta W = BA = 0$, и модель стартует ровно с предобученных весов $W_0$. На инференсе $B A$ складывается с $W_0$, так что дополнительных задержек нет.

## Direct Preference Optimization (DPO)

В классическом RLHF сначала обучают reward-модель $r_\phi(x, y)$ по парам предпочтений $(y_w \succ y_l \mid x)$, а затем оптимизируют политику $\pi_\theta$ через PPO с KL-штрафом к референсной модели $\pi_{\text{ref}}$.

**DPO** замечает, что оптимальная политика RLHF аналитически выражает награду через отношение вероятностей $\pi_\theta / \pi_{\text{ref}}$, что позволяет убрать отдельную reward-модель и PPO, сведя задачу к простому классификационному лоссу:

$$
\mathcal{L}_{\text{DPO}}(\theta) = -\mathbb{E}_{(x, y_w, y_l)}\!\left[\log \sigma\!\left(\beta \log \frac{\pi_\theta(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \beta \log \frac{\pi_\theta(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right)\right].
$$

## TODO дописать после лекций

- [ ] Разобрать QLoRA (4-bit NormalFloat + двойное квантование) и выбор модулей (`q_proj`, `v_proj` vs все линейные слои).
- [ ] Вывести аналитическую связь между RLHF с KL-регуляризацией и функцией потерь DPO.
- [ ] Добавить заметку про GRPO и verifiable rewards для reasoning-моделей.
