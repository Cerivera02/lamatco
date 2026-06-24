import Select, { type Props as ReactSelectProps } from 'react-select';
import { getSelectStyles, type SelectSize } from '@/components/ui/selectStyles';

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
};

type SelectFieldProps<T extends string> = {
  inputId?: string;
  options: SelectOption<T>[];
  value: SelectOption<T> | null;
  onChange: (option: SelectOption<T> | null) => void;
  placeholder?: string;
  isDisabled?: boolean;
  isClearable?: boolean;
  isSearchable?: boolean;
  /** Renderiza el menú en portal (recomendado dentro de modales) */
  menuPortal?: boolean;
  noOptionsMessage?: string;
  size?: SelectSize;
  className?: string;
};

export function SelectField<T extends string>({
  inputId,
  options,
  value,
  onChange,
  placeholder = 'Seleccionar...',
  isDisabled = false,
  isClearable = false,
  isSearchable = true,
  menuPortal = true,
  noOptionsMessage = 'Sin opciones',
  size = 'default',
  className,
}: SelectFieldProps<T>) {
  const selectProps: ReactSelectProps<SelectOption<T>, false> = {
    inputId,
    instanceId: inputId,
    options,
    value,
    onChange,
    placeholder,
    isDisabled,
    isClearable,
    isSearchable,
    styles: getSelectStyles<T>(size),
    className: className,
    classNamePrefix: 'lamatco-select',
    menuPortalTarget: menuPortal ? document.body : undefined,
    menuPosition: menuPortal ? 'fixed' : 'absolute',
    noOptionsMessage: () => noOptionsMessage,
  };

  return <Select {...selectProps} />;
}
