const rules = new Intl.PluralRules('en');

/** Picks the form for a count by the language's plural rules: plural(3, { one: 'item', other: 'items' }) */
export const plural = (n, forms) => forms[rules.select(n)] ?? forms.other;
