---
title: "Языковые модели, Perplexity и Seq2Seq"
part: foundations
order: 2
status: clean
updated: 2026-12-11
summary: "Авторегрессионная факторизация вероятности текста, кросс-энтропия и интуиция Perplexity, проблема затухания градиентов в RNN и архитектура Encoder–Decoder."
tags: ["lm", "perplexity", "rnn", "seq2seq"]
---

## Авторегрессионное языковое моделирование

Языковая модель (Language Model, LM) оценивает вероятность последовательности токенов $x = (x_1, \dots, x_T)$. По цепному правилу теории вероятностей совместное распределение точно раскладывается на произведение условных:

$$
P_\theta(x_1, \dots, x_T) = \prod_{t=1}^{T} P_\theta(x_t \mid x_{<t}).
$$

Обучение сводится к минимизации отрицательного лог-правдоподобия (Negative Log-Likelihood, NLL) на токене:

$$
\mathcal{L}(\theta) = -\frac{1}{T} \sum_{t=1}^{T} \log P_\theta(x_t \mid x_{<t}).
$$

## Perplexity: как её интерпретировать

> [!definition] Perplexity (перплексия)
> Перплексия модели на тестовой последовательности длины $T$ — это экспонента от средней кросс-энтропии:
>
> $$
> \operatorname{PPL}(x) = \exp\!\left(-\frac{1}{T} \sum_{t=1}^{T} \log P_\theta(x_t \mid x_{<t})\right) = \left(\prod_{t=1}^{T} \frac{1}{P_\theta(x_t \mid x_{<t})}\right)^{1/T}.
> $$

> [!intuition] Эффективный фактор ветвления
> Если модель на каждом шаге равномерно сомневается между $K$ вариантами ($P = 1/K$), то $\operatorname{PPL} = K$. То есть $\operatorname{PPL} = 12$ означает, что в среднем модель «удивляется» тексту примерно так же, как при равномерном выборе из 12 равновероятных токенов.

> [!warning] Нельзя напрямую сравнивать PPL моделей с разными токенизаторами
> Перплексия нормируется на число **токенов** $T$. Если один токенизатор режет текст на более мелкие куски, предсказывать каждый отдельный кусок легче, и его token-level PPL будет искусственно ниже. Для честного сравнения используют **bits-per-byte (BPB)** или **bits-per-character (BPC)**.

## RNN, затухающие градиенты и LSTM

В базовой рекуррентной сети скрытое состояние обновляется как:

$$
h_t = \tanh(W_h h_{t-1} + W_x e_t + b).
$$

При обратном распространении через время (BPTT) градиент от шага $T$ к шагу $k$ содержит произведение якобианов длины $T - k$:

$$
\frac{\partial h_T}{\partial h_k} = \prod_{t=k+1}^{T} \frac{\partial h_t}{\partial h_{t-1}} = \prod_{t=k+1}^{T} \operatorname{diag}\!\left(1 - h_t^2\right) W_h^T.
$$

- Если наибольшее сингулярное число $\sigma_{\max}(W_h) < 1$ (плюс производная $\tanh' \le 1$), градиент **экспоненциально затухает** — сеть не учит дальние зависимости.
- Если $\sigma_{\max}(W_h) > 1$, градиент **взрывается** (лечат gradient clipping: $\tilde{g} = g \cdot \min(1, \tau / \|g\|_2)$).

В **LSTM** и **GRU** добавляется аддитивный путь памяти (cell state) $c_t = f_t \odot c_{t-1} + i_t \odot \tilde{c}_t$: производная $\frac{\partial c_t}{\partial c_{t-1}} \approx \operatorname{diag}(f_t)$ позволяет при $f_t \approx 1$ проносить градиент далеко назад без умножения на $W_h^T$.

## Seq2Seq (Encoder–Decoder) и бутылочное горлышко

Для задач перевода или суммаризации вход $x_{1:S}$ и выход $y_{1:T}$ имеют разные длины:
1. **Encoder** прогоняет входную последовательность и сворачивает её в последний вектор состояния $h_S$.
2. **Decoder** инициализируется из $h_S$ и авторегрессионно генерирует $y_1, y_2, \dots, y_T$.

На обучении обычно используют **Teacher Forcing**: на шаг $t$ декодеру подают истинный предыдущий токен $y_{t-1}^*$ вместо собственного предсказания $\hat{y}_{t-1}$. Это сильно ускоряет сходимость, но создаёт разрыв между обучением и инференсом (**exposure bias**).

<figure class="diagram">
<svg viewBox="0 0 640 130" width="640" height="130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Бутылочное горлышко в классическом Seq2Seq">
  <style>
    .enc { fill: var(--diagram-box-2); stroke: var(--accent-cv); stroke-width: 1.5; }
    .bot { fill: var(--diagram-box-3); stroke: var(--accent-nlp); stroke-width: 1.8; }
    .dec { fill: var(--diagram-box-1); stroke: var(--accent-matrices); stroke-width: 1.5; }
    .txt { font-family: 'IBM Plex Sans', sans-serif; font-size: 13px; font-weight: 600; fill: var(--diagram-stroke); text-anchor: middle; }
    .sub { font-family: 'JetBrains Mono', monospace; font-size: 11px; fill: var(--diagram-muted); text-anchor: middle; }
    .arr { stroke: var(--diagram-muted); stroke-width: 1.5; fill: none; marker-end: url(#seq-arrow); }
  </style>
  <defs>
    <marker id="seq-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--diagram-muted)" />
    </marker>
  </defs>
  <rect x="20" y="34" width="68" height="42" rx="6" class="enc" />
  <text x="54" y="59" class="txt">h₁</text>
  <text x="54" y="96" class="sub">x₁</text>
  <rect x="116" y="34" width="68" height="42" rx="6" class="enc" />
  <text x="150" y="59" class="txt">h₂</text>
  <text x="150" y="96" class="sub">x₂</text>
  <rect x="212" y="34" width="68" height="42" rx="6" class="enc" />
  <text x="246" y="59" class="txt">h_S</text>
  <text x="246" y="96" class="sub">x_S</text>
  <rect x="314" y="26" width="94" height="58" rx="6" class="bot" />
  <text x="361" y="51" class="txt">c = h_S</text>
  <text x="361" y="70" class="sub">bottleneck</text>
  <rect x="442" y="34" width="76" height="42" rx="6" class="dec" />
  <text x="480" y="59" class="txt">s₁ → y₁</text>
  <text x="480" y="96" class="sub">&lt;bos&gt;</text>
  <rect x="544" y="34" width="76" height="42" rx="6" class="dec" />
  <text x="582" y="59" class="txt">s₂ → y₂</text>
  <text x="582" y="96" class="sub">y₁</text>
  <path d="M 88 55 L 114 55" class="arr" />
  <path d="M 184 55 L 210 55" class="arr" />
  <path d="M 280 55 L 312 55" class="arr" />
  <path d="M 408 55 L 440 55" class="arr" />
  <path d="M 518 55 L 542 55" class="arr" />
</svg>
<figcaption>Вся информация о предложении любой длины должна поместиться в один вектор c = h_S фиксированного размера.</figcaption>
</figure>

Две главные проблемы RNN Seq2Seq:
1. **Информационное бутылочное горлышко:** на длинных текстах качество резко падает.
2. **Невозможность распараллелить по времени $T$:** шаг $h_t$ ждёт $h_{t-1}$.

Обе проблемы радикально решает [механизм внимания (Attention)](/03-scaled-dot-product-attention/).
