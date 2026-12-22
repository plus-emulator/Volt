import { RefObject, useCallback, useLayoutEffect, useState } from 'react';
import { LocalizeShortNumber } from '../../api';

/** The texts an amount can show, from the longest to the shortest. */
export const getAmountForms = (amount: number, full: string = amount.toString(), short: boolean = false): string[] => {
    const forms = [LocalizeShortNumber(amount).toLowerCase(), LocalizeShortNumber(amount, 0).toLowerCase()];

    return short ? forms : [full, ...forms];
};

/** Shortens the longest texts first, until the texts fit together. Equally long texts are shortened together. */
export const fitAmounts = (forms: string[][], fits: (texts: string[]) => boolean): string[] => {
    const steps = forms.map(() => 0);
    const getTexts = () => forms.map((texts, index) => texts[steps[index]]);

    while (!fits(getTexts())) {
        const lengths = getTexts().map((text, index) => (steps[index] < forms[index].length - 1 ? text.length : 0));
        const longest = Math.max(...lengths);

        if (!longest) break;

        lengths.forEach((length, index) => length === longest && steps[index]++);
    }

    return getTexts();
};

/**
 * The text of each amount in the element: in full when they fit the field, else in the short form.
 * The amounts are the `data-amount` nodes in the element, or the element itself.
 */
export const useFittingAmounts = (ref: RefObject<HTMLElement>, forms: string[][], getFieldWidth: (element: HTMLElement) => number): string[] => {
    const [texts, setTexts] = useState(() => forms.map((entry) => entry[0]));
    const formsKey = JSON.stringify(forms);

    const update = useCallback(() => {
        const element = ref.current;

        if (!element) return;

        const probe = element.cloneNode(true) as HTMLElement;
        const slots = probe.matches('[data-amount]') ? [probe] : [...probe.querySelectorAll<HTMLElement>('[data-amount]')];
        const fieldWidth = getFieldWidth(element);

        // A long text may use the padding of its field.
        Object.assign(probe.style, { position: 'absolute', right: 'auto', width: 'max-content', maxWidth: 'none', padding: '0', visibility: 'hidden' });
        element.parentElement.append(probe);

        const next = fitAmounts(JSON.parse(formsKey), (candidate) => {
            slots.forEach((slot, index) => (slot.textContent = candidate[index]));

            return probe.offsetWidth <= fieldWidth;
        });

        probe.remove();
        setTexts((previous) => (previous.join('|') === next.join('|') ? previous : next));
    }, [ref, formsKey, getFieldWidth]);

    // A theme, a font or a rotated phone changes the size of the text or its field.
    useLayoutEffect(() => {
        update();

        if (!ref.current) return;

        const observer = new ResizeObserver(update);

        observer.observe(ref.current);
        observer.observe(ref.current.parentElement);

        return () => observer.disconnect();
    }, [ref, update]);

    return texts;
};
