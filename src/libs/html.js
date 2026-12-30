const { parse } = require('parse5');
const { adapter } = require('parse5-htmlparser2-tree-adapter');
const { getAttributeValue, getElementsByClassName } = require('domutils');

// Parses a page or an HTML snippet the way a browser does and returns the top-level
// nodes in the format domutils works with.
const parseHtml = (html) => parse(html, { treeAdapter: adapter }).children;

const splitClasses = (value) => (value || '').split(/\s+/);

const classesOf = (element) => splitClasses(getAttributeValue(element, 'class'));

// domutils compares a plain string with the whole class attribute, so `val` would miss
// `class="val big"`. Match a single class instead, like a CSS `.name` selector.
const findByClass = (name, nodes) =>
  getElementsByClassName((value) => splitClasses(value).includes(name), nodes);

module.exports = { parseHtml, classesOf, findByClass };
