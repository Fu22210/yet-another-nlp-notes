---
title: "Стратегии декодирования: Beam Search, Top-k и Top-p"
part: llm
order: 5
status: wip
updated: 2026-12-11
summary: "Почему жадный поиск и Beam Search склонны к повторам в открытой генерации, как работает температура и в чём разница между Top-k и Nucleus (Top-p) сэмплингом."
tags: ["decoding", "beam-search", "top-p", "sampling"]
---

## Постановка задачи

На шаге $t$ языковая модель выдаёт вектор логитов $z_t \in \mathbb{R}^{V}$ и распределение $P(x_t \mid x_{<t}) = \operatorname{softmax}(z_t)$. Нам нужно выбрать следующий токен $x_t$ — и от алгоритма выбора напрямую зависит, будет ли текст скучным, зацикленным или бессвязным.

## Детерминированный поиск: Greedy и Beam Search

- **Greedy decoding:** на каждом шаге берём $\arg\max_v P(v \mid x_{<t})$. Быстро, но локальный максимум часто пропускает более вероятные продолжения.
- **Beam Search (ширина луча $B$):** хранит $B$ лучших частичных гипотез по суммарному лог-правдоподобию $\sum_{t=1}^{T} \log P(x_t \mid x_{<t})$. Поскольку логарифмы отрицательны, алгоритм любит короткие ответы — поэтому вводят нормировку по длине (length penalty):

$$
\operatorname{score}(y) = \frac{1}{|y|^\alpha} \sum_{t=1}^{|y|} \log P(y_t \mid y_{<t}), \qquad \alpha \in [0.6, 1.0].
$$

> [!intuition] Проблема вырождения в открытой генерации
> В машинном переводе и ASR Beam Search отлично работает, потому что у ответа узкое пространство правильных вариантов. Но в свободной генерации текста максимизация вероятности часто приводит к безопасным банальностям и зацикливанию («я думаю, что я думаю, что...»).

## Стохастический сэмплинг: Temperature, Top-k и Top-p

### Temperature scaling

Делим логиты на температуру $\tau > 0$ перед softmax:

$$
P_\tau(v \mid x_{<t}) = \frac{\exp(z_v / \tau)}{\sum_{j=1}^{V} \exp(z_j / \tau)}.
$$

- $\tau \to 0$: распределение вырождается в greedy $\arg\max$;
- $\tau = 1$: исходное распределение модели;
- $\tau > 1$: распределение сглаживается, возрастает разнообразие (и риск галлюцинаций).

### Обрезка хвоста: Top-k vs Nucleus (Top-p)

Сэмплинг из полного словаря иногда вытягивает мусорные токены из длинного хвоста. Его обрезают двумя способами:
- **Top-k:** оставляем только $k$ наиболее вероятных токенов и перенормируем их вероятности. Минус: фиксированное $k$ не адаптируется к энтропии контекста (где-то нужен 1 очевидный токен, а где-то 50 равноправных вариантов).
- **Top-p (Nucleus Sampling):** сортируем токены по убыванию вероятности и берём минимальный набор $V^{(p)}$, суммарная вероятность которого $\sum_{v \in V^{(p)}} P(v) \ge p$ (обычно $p \in [0.85, 0.95]$).

| Метод | Детерминирован? | Адаптивен к уверенности модели? | Типичное применение |
|---|---|---|---|
| **Greedy** | Да | — | Код, точные факты, бенчмарки |
| **Beam Search** | Да | — | Перевод, суммаризация, ASR |
| **Top-k** | Нет | Нет (фиксированное $k$) | Базовый сэмплинг |
| **Top-p + $\tau$** | Нет | Да (размер ядра меняется сам) | Диалог, творческая генерация, LLM |

## Минимальный шаг Top-p сэмплинга на PyTorch

```python
import torch
import torch.nn.functional as F

@torch.no_grad()
def sample_top_p(logits: torch.Tensor, temperature: float = 0.8, top_p: float = 0.9) -> int:
    if temperature <= 0:
        return int(torch.argmax(logits, dim=-1).item())

    probs = F.softmax(logits / temperature, dim=-1)
    sorted_probs, sorted_idx = torch.sort(probs, descending=True)
    cum_probs = torch.cumsum(sorted_probs, dim=-1)

    # Оставляем токены, пока накопленная масса < top_p (плюс первый, перешагнувший порог)
    mask = (cum_probs - sorted_probs) > top_p
    sorted_probs[mask] = 0.0
    sorted_probs /= sorted_probs.sum()

    next_in_sorted = torch.multinomial(sorted_probs, num_samples=1)
    return int(sorted_idx[next_in_sorted].item())
```

## TODO дописать

- [ ] Min-p sampling и repetition penalty.
- [ ] Speculative decoding: ускорение генерации большой модели с помощью маленькой draft-модели без изменения итогового распределения.
