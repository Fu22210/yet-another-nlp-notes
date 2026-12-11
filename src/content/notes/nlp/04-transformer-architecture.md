---
title: "Архитектура трансформера: Pre-LN, RoPE, SwiGLU и KV-кэш"
part: transformers
order: 4
status: clean
updated: 2026-12-11
summary: "Как устроен современный decoder-only блок трансформера, почему Pre-LN стабильнее Post-LN, математика RoPE и расчёт памяти KV-кэша на инференсе."
tags: ["transformer", "rope", "swiglu", "kv-cache", "gqa"]
---

## Анатомия современного Decoder-only блока

Оригинальный трансформер 2017 года (Post-LN, ReLU, абсолютные синусоиды) заметно эволюционировал. Почти все современные LLM (LLaMA, Qwen, Mistral) используют **Pre-Norm decoder-only** блок:

$$
h' = x + \operatorname{Attention}(\operatorname{RMSNorm}(x)), \qquad y = h' + \operatorname{SwiGLU}(\operatorname{RMSNorm}(h')).
$$

<figure class="diagram">
<svg viewBox="0 0 640 150" width="640" height="150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Схема современного Pre-LN блока трансформера">
  <style>
    .b1 { fill: var(--diagram-box-1); stroke: var(--accent-matrices); stroke-width: 1.5; }
    .b2 { fill: var(--diagram-box-2); stroke: var(--accent-cv); stroke-width: 1.5; }
    .b3 { fill: var(--diagram-box-3); stroke: var(--accent-nlp); stroke-width: 1.5; }
    .txt { font-family: 'IBM Plex Sans', sans-serif; font-size: 12.5px; font-weight: 600; fill: var(--diagram-stroke); text-anchor: middle; }
    .sub { font-family: 'JetBrains Mono', monospace; font-size: 11px; fill: var(--diagram-muted); text-anchor: middle; }
    .arr { stroke: var(--diagram-muted); stroke-width: 1.5; fill: none; marker-end: url(#tr-arrow); }
    .res { stroke: var(--accent-matrices); stroke-width: 1.5; stroke-dasharray: 4 3; fill: none; marker-end: url(#tr-arrow); }
  </style>
  <defs>
    <marker id="tr-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--diagram-muted)" />
    </marker>
  </defs>
  <text x="34" y="88" class="txt">x</text>
  <rect x="64" y="62" width="84" height="42" rx="6" class="b1" />
  <text x="106" y="87" class="txt">RMSNorm</text>
  <rect x="172" y="62" width="112" height="42" rx="6" class="b3" />
  <text x="228" y="81" class="txt">Causal Attn</text>
  <text x="228" y="96" class="sub">+ RoPE</text>
  <circle cx="316" cy="83" r="13" class="b1" />
  <text x="316" y="88" class="txt">+</text>
  <rect x="354" y="62" width="84" height="42" rx="6" class="b1" />
  <text x="396" y="87" class="txt">RMSNorm</text>
  <rect x="462" y="62" width="100" height="42" rx="6" class="b2" />
  <text x="512" y="81" class="txt">SwiGLU</text>
  <text x="512" y="96" class="sub">FFN</text>
  <circle cx="596" cy="83" r="13" class="b1" />
  <text x="596" y="88" class="txt">+</text>
  <path d="M 44 83 L 62 83" class="arr" />
  <path d="M 148 83 L 170 83" class="arr" />
  <path d="M 284 83 L 301 83" class="arr" />
  <path d="M 329 83 L 352 83" class="arr" />
  <path d="M 438 83 L 460 83" class="arr" />
  <path d="M 562 83 L 581 83" class="arr" />
  <path d="M 48 83 L 48 26 L 316 26 L 316 68" class="res" />
  <path d="M 338 83 L 338 26 L 596 26 L 596 68" class="res" />
  <text x="182" y="18" class="sub">чистая residual-магистраль</text>
  <text x="468" y="18" class="sub">residual skip</text>
</svg>
<figcaption>Pre-LN сохраняет чистую residual-магистраль от входа к выходу, благодаря чему градиенты спокойно проходят через десятки слоёв.</figcaption>
</figure>

### Pre-LN vs Post-LN и RMSNorm

- **Post-LN:** $y = \operatorname{LN}(x + F(x))$ — слой нормализации стоит прямо на residual-магистрали, поэтому на старте обучения градиенты у верхних слоёв велики, и без аккуратного learning-rate warmup модель расходится.
- **Pre-LN:** $y = x + F(\operatorname{LN}(x))$ — единичный путь градиента $I$ ничем не искажается; обучение гораздо стабильнее.
- **RMSNorm:** упрощает LayerNorm, убирая вычитание среднего (re-centering) и оставляя только масштабирование по RMS:
  $$
  \operatorname{RMSNorm}(x) = \frac{x}{\sqrt{\frac{1}{d}\sum_{i=1}^{d} x_i^2 + \varepsilon}} \odot \gamma.
  $$

## Позиционные кодировки и RoPE

Сам по себе [Self-Attention](/03-scaled-dot-product-attention/) **перестановочно-эквивариантен**: если перемешать токены (без маски), выходы просто переставятся. Чтобы модель знала порядок слов, вводят позиционную информацию.

В **Rotary Position Embedding (RoPE)** пары координат векторов $q$ и $k$ на позиции $m$ поворачиваются в $\mathbb{R}^2$ на угол $m \theta_i$ (где $\theta_i = 10000^{-2i/d}$):

$$
R_{\Theta, m}^{(i)} = \begin{pmatrix} \cos(m\theta_i) & -\sin(m\theta_i) \\ \sin(m\theta_i) & \cos(m\theta_i) \end{pmatrix}.
$$

> [!theorem] Относительность скалярного произведения в RoPE
> Так как матрицы поворота ортогональны и $(R_m)^T R_n = R_{n-m}$, скалярное произведение повёрнутых запроса на позиции $m$ и ключа на позиции $n$ зависит **только от их относительного расстояния** $n - m$:
>
> $$
> (R_m q)^T (R_n k) = q^T R_m^T R_n k = q^T R_{n - m} k.
> $$

```python
import torch

def apply_rope(x: torch.Tensor, cos: torch.Tensor, sin: torch.Tensor) -> torch.Tensor:
    """x: (B, n_heads, T, d_head), cos/sin: (1, 1, T, d_head // 2)."""
    x1, x2 = x[..., ::2], x[..., 1::2]
    out1 = x1 * cos - x2 * sin
    out2 = x1 * sin + x2 * cos
    return torch.stack((out1, out2), dim=-1).flatten(-2)
```

## FFN и SwiGLU

Вместо классического двухслойного MLP $\operatorname{ReLU}(x W_1) W_2$ в LLM используют гейтовый блок **SwiGLU**:

$$
\operatorname{SwiGLU}(x) = \left(\operatorname{SiLU}(x W_{\text{gate}}) \odot (x W_{\text{up}})\right) W_{\text{down}}, \qquad \operatorname{SiLU}(z) = z \cdot \sigma(z).
$$

Чтобы сохранить прежнее число параметров при трёх матрицах вместо двух, скрытую размерность обычно берут $d_{\text{ff}} \approx \frac{8}{3} d_{\text{model}}$ вместо $4 d_{\text{model}}$.

## KV-кэш и переход от MHA к GQA

При авторегрессионной генерации токен за токеном ключи и значения прошлых позиций $k_1, \dots, k_{t-1}$ и $v_1, \dots, v_{t-1}$ не меняются. Чтобы не пересчитывать их заново на каждом шаге, их сохраняют в **KV-кэш**:
- на шаге $t$ считаем только $q_t, k_t, v_t$ для одного нового токена и дописываем $(k_t, v_t)$ в кэш;
- сложность генерации одного токена падает с $O(t^2)$ до $O(t)$, но узким местом становится **объём и пропускная способность памяти GPU**.

> [!example] Сколько памяти занимает KV-кэш на один токен
> Для модели с $L$ слоями, $n_{\text{kv}}$ головами ключей/значений, размерностью головы $d_h$ и типом `bf16` (2 байта):
>
> $$
> \text{Bytes / token} = 2_{\text{(K и V)}} \cdot L \cdot n_{\text{kv}} \cdot d_h \cdot 2_{\text{(bytes)}} = 4 \cdot L \cdot n_{\text{kv}} \cdot d_h.
> $$
>
> Именно ради сжатия $n_{\text{kv}}$ в **GQA (Grouped-Query Attention)** несколько голов $Q$ делят общую пару голов $(K, V)$: при $n_q = 32, n_{\text{kv}} = 8$ размер KV-кэша уменьшается в 4 раза почти без потери качества.
