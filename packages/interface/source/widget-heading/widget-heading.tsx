import styles from './widget-heading.module.css';

export const WidgetHeading = (props: { readonly title: string }) => <h2 class={styles['heading']}>{props.title}</h2>;
