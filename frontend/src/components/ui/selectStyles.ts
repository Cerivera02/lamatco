import type { GroupBase, StylesConfig } from 'react-select';
import type { SelectOption } from '@/components/ui/SelectField';

export type SelectSize = 'default' | 'compact' | 'inline';

export function getSelectStyles<T extends string>(
  size: SelectSize = 'default',
): StylesConfig<SelectOption<T>, false, GroupBase<SelectOption<T>>> {
  const minHeight = size === 'default' ? 48 : size === 'compact' ? 34 : 32;
  const fontSize = size === 'inline' ? '0.875rem' : '0.925rem';

  return {
    control: (base, state) => ({
      ...base,
      minHeight,
      borderRadius: 10,
      borderColor: state.isFocused ? 'var(--brand-primary)' : 'var(--brand-border)',
      backgroundColor: 'var(--brand-surface)',
      boxShadow: state.isFocused
        ? '0 0 0 4px color-mix(in srgb, var(--brand-primary) 10%, transparent)'
        : 'none',
      '&:hover': {
        borderColor: state.isFocused ? 'var(--brand-primary)' : 'var(--brand-border)',
      },
      cursor: state.isDisabled ? 'not-allowed' : 'pointer',
      opacity: state.isDisabled ? 0.7 : 1,
    }),
    valueContainer: (base) => ({
      ...base,
      padding: size === 'default' ? '2px 12px' : '0 8px',
    }),
    placeholder: (base) => ({
      ...base,
      color: 'var(--brand-text-muted)',
    }),
    singleValue: (base) => ({
      ...base,
      color: 'var(--brand-text)',
    }),
    input: (base) => ({
      ...base,
      color: 'var(--brand-text)',
    }),
    menu: (base) => ({
      ...base,
      borderRadius: 10,
      border: '1px solid var(--brand-border)',
      boxShadow: 'var(--shadow-card-md)',
      overflow: 'hidden',
      zIndex: 60,
    }),
    menuPortal: (base) => ({
      ...base,
      zIndex: 70,
    }),
    menuList: (base) => ({
      ...base,
      padding: 4,
    }),
    option: (base, state) => ({
      ...base,
      borderRadius: 8,
      fontSize,
      cursor: 'pointer',
      backgroundColor: state.isSelected
        ? 'var(--brand-primary)'
        : state.isFocused
          ? 'var(--brand-primary-light)'
          : 'transparent',
      color: state.isSelected ? '#fff' : 'var(--brand-text)',
      '&:active': {
        backgroundColor: state.isSelected
          ? 'var(--brand-primary-dark)'
          : 'var(--brand-primary-light)',
      },
    }),
    indicatorSeparator: () => ({
      display: 'none',
    }),
    dropdownIndicator: (base, state) => ({
      ...base,
      color: 'var(--brand-text-muted)',
      paddingRight: size === 'default' ? 12 : 6,
      paddingLeft: size === 'default' ? undefined : 0,
      transform: state.selectProps.menuIsOpen ? 'rotate(180deg)' : undefined,
      transition: 'transform 0.2s ease',
      '&:hover': {
        color: 'var(--brand-primary-dark)',
      },
    }),
    clearIndicator: (base) => ({
      ...base,
      color: 'var(--brand-text-muted)',
      '&:hover': {
        color: 'var(--brand-danger)',
      },
    }),
  };
}
