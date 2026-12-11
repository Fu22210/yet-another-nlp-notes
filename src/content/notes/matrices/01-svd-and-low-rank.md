---
title: "Сингулярное разложение (SVD) и малоранговые приближения"
course: matrices
order: 1
status: clean
updated: 2026-12-11
summary: "Геометрия SVD, теорема Эккарта — Янга — Мирского и почему малоранговые матрицы повсюду в ML (PCA, LoRA, эмбеддинги)."
tags: ["svd", "low-rank", "norms", "pca"]
---

## Основная идея

Сингулярное разложение (Singular Value Decomposition, SVD) — способ разложить **любую** прямоугольную матрицу $A \in \mathbb{R}^{m \times n}$ в произведение трёх матриц с предельно прозрачной геометрией:

$$
A = U \Sigma V^T
$$

где:
- $U \in \mathbb{R}^{m \times m}$ — ортогональная матрица ($U^T U = I_m$), её столбцы $u_i$ называются **левыми сингулярными векторами**;
- $\Sigma \in \mathbb{R}^{m \times n}$ — диагональная матрица с неотрицательными **сингулярными числами** $\sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_r > 0$, где $r = \operatorname{rank}(A)$;
- $V \in \mathbb{R}^{n \times n}$ — ортогональная матрица ($V^T V = I_n$), её столбцы $v_i$ — **правые сингулярные векторы**.

> [!intuition] Три шага действия линейного оператора
> Действие матрицы $A$ на вектор $x \in \mathbb{R}^n$ раскладывается на три операции:
> 1. $V^T x$ — поворот (или отражение) в ортонормированный базис правых сингулярных векторов;
> 2. $\Sigma (V^T x)$ — растяжение вдоль координатных осей в $\sigma_i$ раз (и дополнение нулями или обрезка до размерности $m$);
> 3. $U (\dots)$ — поворот в целевом пространстве $\mathbb{R}^m$.
>
> Единичная сфера в $\mathbb{R}^n$ под действием $A$ переходит в эллипсоид в $\mathbb{R}^m$ с полуосями $\sigma_i u_i$.

<figure class="diagram">
<svg viewBox="0 0 640 165" width="640" height="165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Схема усечённого SVD разложения">
  <style>
    .bx-1 { fill: var(--diagram-box-1); stroke: var(--accent-matrices); stroke-width: 1.5; }
    .bx-2 { fill: var(--diagram-box-2); stroke: var(--accent-cv); stroke-width: 1.5; }
    .bx-3 { fill: var(--diagram-box-3); stroke: var(--accent-nlp); stroke-width: 1.5; }
    .lbl { font-family: 'IBM Plex Serif', Georgia, serif; font-size: 16px; font-weight: 600; fill: var(--diagram-stroke); text-anchor: middle; }
    .dim { font-family: 'JetBrains Mono', monospace; font-size: 12px; fill: var(--diagram-muted); text-anchor: middle; }
    .op  { font-family: 'IBM Plex Serif', Georgia, serif; font-size: 20px; fill: var(--diagram-muted); text-anchor: middle; }
  </style>
  <rect x="26" y="24" width="110" height="104" rx="4" class="bx-1" />
  <text x="81" y="81" class="lbl">A</text>
  <text x="81" y="146" class="dim">m × n</text>
  <text x="166" y="82" class="op">≈</text>
  <rect x="196" y="24" width="46" height="104" rx="4" class="bx-2" />
  <text x="219" y="81" class="lbl">Uₖ</text>
  <text x="219" y="146" class="dim">m × k</text>
  <text x="266" y="82" class="op">·</text>
  <rect x="290" y="53" width="46" height="46" rx="4" class="bx-1" />
  <line x1="297" y1="60" x2="329" y2="92" stroke="var(--accent-matrices)" stroke-width="1.4" stroke-dasharray="3 2" />
  <text x="313" y="81" class="lbl">Σₖ</text>
  <text x="313" y="146" class="dim">k × k</text>
  <text x="360" y="82" class="op">·</text>
  <rect x="384" y="53" width="110" height="46" rx="4" class="bx-3" />
  <text x="439" y="81" class="lbl">Vₖᵀ</text>
  <text x="439" y="146" class="dim">k × n</text>
  <text x="568" y="69" class="dim">память:</text>
  <text x="568" y="89" class="dim">k(m + n + 1)</text>
  <text x="568" y="108" class="dim">вместо m·n</text>
</svg>
<figcaption>Усечённое SVD ранга k хранит только первые k сингулярных троек вместо полной матрицы m × n.</figcaption>
</figure>

## Связь со спектральным разложением

Матрицы $A^T A$ и $A A^T$ симметричны и положительно полуопределены:

$$
A^T A = V (\Sigma^T \Sigma) V^T, \qquad A A^T = U (\Sigma \Sigma^T) U^T
$$

Отсюда сразу следует:
- сингулярные числа $\sigma_i = \sqrt{\lambda_i(A^T A)}$;
- столбцы $V$ — собственные векторы $A^T A$, столбцы $U$ — собственные векторы $A A^T$;
- спектральная норма матрицы $\|A\|_2 = \sigma_1$, норма Фробениуса $\|A\|_F = \sqrt{\sum_{i=1}^r \sigma_i^2}$.

В виде суммы матриц ранга 1:

$$
A = \sum_{i=1}^{r} \sigma_i u_i v_i^T
$$

## Малоранговое приближение

Если оставить в сумме только первые $k < r$ слагаемых, получится матрица $A_k = \sum_{i=1}^{k} \sigma_i u_i v_i^T$ ранга $k$.

> [!theorem] Эккарта — Янга — Мирского
> Среди всех матриц $B \in \mathbb{R}^{m \times n}$ с $\operatorname{rank}(B) \le k$ матрица $A_k = U_k \Sigma_k V_k^T$ минимизирует ошибку приближения одновременно по спектральной норме и по норме Фробениуса:
>
> $$
> \min_{\operatorname{rank}(B) \le k} \|A - B\|_2 = \|A - A_k\|_2 = \sigma_{k+1},
> $$
> $$
> \min_{\operatorname{rank}(B) \le k} \|A - B\|_F = \|A - A_k\|_F = \sqrt{\sum_{i=k+1}^{r} \sigma_i^2}.
> $$

## Где это всплывает в NLP и CV

| Задача | Как используется SVD / малый ранг | Ссылка в конспекте |
|---|---|---|
| Эмбеддинги слов (PMI / LSA) | Усечённое SVD матрицы сдвинутого PMI даёт плотные векторы слов | [Токенизация и эмбеддинги](/nlp/01-tokenization-and-embeddings/) |
| LoRA / адаптация LLM | Приращение весов $\Delta W = B A$ параметризуется матрицей малого ранга $r \ll d$ | *планируется в NLP* |
| Сжатие изображений и весов CNN | Разложение матриц весов и фильтров на малоранговые факторы | [Свёртки и рецептивные поля](/cv/01-convolutions-and-receptive-field/) |
| Анализ L2-регуляризации | Спектральное разложение гессиана $H = Q\Lambda Q^T$ показывает сжатие весов по осям кривизны | [Регуляризация и нормализация](/cv/02-regularization-and-normalization/) |

## Мини-пример на NumPy

```python
import numpy as np

def low_rank_approx(A: np.ndarray, k: int) -> tuple[np.ndarray, float]:
    """Возвращает наилучшее приближение ранга k и относительную ошибку по Фробениусу."""
    U, s, Vt = np.linalg.svd(A, full_matrices=False)
    A_k = (U[:, :k] * s[:k]) @ Vt[:k, :]
    rel_err = np.linalg.norm(s[k:]) / np.linalg.norm(s)
    return A_k, float(rel_err)

rng = np.random.default_rng(42)
# Матрица с быстрым убыванием спектра + небольшой шум
M = rng.normal(size=(200, 10)) @ rng.normal(size=(10, 150)) + 0.05 * rng.normal(size=(200, 150))

M_10, err = low_rank_approx(M, k=10)
print(f"Относительная ошибка при k=10: {err:.4f}")
```

> [!warning] Численная аккуратность
> На практике **не надо** считать SVD через явное вычисление $A^T A$ и поиск его собственных векторов: число обусловленности при этом возводится в квадрат, $\kappa(A^T A) = \kappa(A)^2$, и малые сингулярные числа теряют точность. Используйте `np.linalg.svd` (или `torch.linalg.svd` / рандомизированное SVD для огромных матриц).
