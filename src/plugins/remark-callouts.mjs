import { visit } from 'unist-util-visit';

const DEFAULT_TITLES = {
  intuition: 'Интуиция',
  theorem: 'Теорема',
  definition: 'Определение',
  note: 'Заметка',
  example: 'Пример',
  warning: 'Важно',
  proof: 'Доказательство',
};

const CALLOUT_RE = /^\[!(intuition|theorem|definition|note|example|warning|proof)\][ \t]*/i;

export default function remarkCallouts() {
  return (tree) => {
    visit(tree, 'blockquote', (node) => {
      const firstChild = node.children?.[0];
      if (!firstChild || firstChild.type !== 'paragraph' || !firstChild.children?.length) {
        return;
      }

      const firstInline = firstChild.children[0];
      if (firstInline.type !== 'text') return;

      const match = firstInline.value.match(CALLOUT_RE);
      if (!match) return;

      const type = match[1].toLowerCase();
      const restOfFirstText = firstInline.value.slice(match[0].length);

      const titleChildren = [];
      const bodyFirstParaChildren = [];
      let foundNewline = false;

      const inlineNodes = [
        { ...firstInline, value: restOfFirstText },
        ...firstChild.children.slice(1),
      ];

      for (const inline of inlineNodes) {
        if (foundNewline) {
          bodyFirstParaChildren.push(inline);
          continue;
        }
        if (inline.type === 'break') {
          foundNewline = true;
          continue;
        }
        if (inline.type === 'text') {
          const nlIdx = inline.value.indexOf('\n');
          if (nlIdx !== -1) {
            const before = inline.value.slice(0, nlIdx);
            const after = inline.value.slice(nlIdx + 1);
            if (before) titleChildren.push({ type: 'text', value: before });
            if (after) bodyFirstParaChildren.push({ type: 'text', value: after });
            foundNewline = true;
          } else if (inline.value) {
            titleChildren.push(inline);
          }
        } else {
          titleChildren.push(inline);
        }
      }

      const labelText = DEFAULT_TITLES[type] ?? type;
      const resolvedTitle =
        titleChildren.length > 0
          ? [{ type: 'text', value: `${labelText} · ` }, ...titleChildren]
          : [{ type: 'text', value: labelText }];

      const titleNode = {
        type: 'paragraph',
        data: {
          hName: 'div',
          hProperties: { className: ['callout-title'] },
        },
        children: resolvedTitle,
      };

      const remainingChildren = node.children.slice(1);
      const bodyChildren = [];
      if (bodyFirstParaChildren.length > 0) {
        bodyChildren.push({
          type: 'paragraph',
          children: bodyFirstParaChildren,
        });
      }
      bodyChildren.push(...remainingChildren);

      const bodyWrapper = {
        type: 'blockquote',
        data: {
          hName: 'div',
          hProperties: { className: ['callout-body'] },
        },
        children: bodyChildren,
      };

      node.data = {
        hName: 'aside',
        hProperties: {
          className: ['callout', `callout-${type}`],
          'data-callout': type,
        },
      };
      node.children = [titleNode, bodyWrapper];
    });
  };
}
