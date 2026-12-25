const USER_FACING_ATTRIBUTES = new Set(['aria-label', 'aria-description', 'placeholder', 'title']);

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Require user-facing strings to come from the i18n message catalog.',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXText(node) {
        if (node.value.trim()) {
          context.report({ node, message: 'User-facing JSX text must come from next-intl.' });
        }
      },
      JSXAttribute(node) {
        const name = node.name?.name;
        const value = node.value;
        if (!USER_FACING_ATTRIBUTES.has(name) || !value || value.type !== 'Literal') return;
        if (typeof value.value === 'string' && value.value.trim()) {
          context.report({ node, message: `${name} must come from next-intl.` });
        }
      },
    };
  },
};
