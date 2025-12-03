import { getBase } from "@/utils/get";

export type TTemplate = (scope?: any) => string;

const REGEXP = /\{\{((?:(?:"[^"]*")|(?:'[^']*')|(?:`[^`]*`)|(?:\{\{.*?\}\})|(?:[^}]*?))*?)\}\}/g; // eslint-disable-line

const noopHandle = (v: string) => () => v;

export function templateProvider(
  template: string,
  parse?: (v: string) => string,
  regexp?: RegExp,
) {
    const templateLength = template.length;
    const parts = [];
    const parsePart = parse || defaultParse;
    let start = 0;

    template.replace(regexp || REGEXP, (hystack, exp, offset) => {
        const nextLength = offset - start;
        nextLength && parts.push(noopHandle(template.slice(start, offset)));
        exp && parts.push(parsePart(exp));
        start = offset + hystack.length;
        return '';
    });
    start === templateLength
        || parts.push(noopHandle(template.slice(start, templateLength)));
    return templateAggregate(parts);
};

function templateAggregate(parts: TTemplate[]) {
    return (scope?: any) => {
        const partsLength = parts.length;
        const output = new Array(partsLength);
        for (let i = 0; i < partsLength; i++) output[i] = parts[i](scope);
        return output.join('');
    };
}

function defaultParse(expression: string) {
  const paths = expression.split('.');
  return (scope: any) => getBase(scope, paths);
}
