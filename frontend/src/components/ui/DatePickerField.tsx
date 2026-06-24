import { forwardRef, useCallback, useMemo, useState, type InputHTMLAttributes } from 'react';
import DatePicker, { registerLocale, type ReactDatePickerCustomHeaderProps } from 'react-datepicker';
import { format, getMonth, getYear } from 'date-fns';
import { es } from 'date-fns/locale';
import { SelectField } from '@/components/ui/SelectField';

registerLocale('es', es);

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, month) => ({
  value: String(month),
  label: format(new Date(2024, month, 1), 'LLLL', { locale: es }),
}));

function isSameCalendarMonth(a: Date, b: Date) {
  return getMonth(a) === getMonth(b) && getYear(a) === getYear(b);
}

function buildYearOptions(minDate?: Date, maxDate?: Date) {
  const currentYear = new Date().getFullYear();
  const startYear = minDate?.getFullYear() ?? currentYear - 10;
  const endYear = maxDate?.getFullYear() ?? currentYear + 10;
  const years: number[] = [];

  for (let year = startYear; year <= endYear; year += 1) {
    years.push(year);
  }

  return years.map((year) => ({
    value: String(year),
    label: String(year),
  }));
}

function DatePickerCalendarHeader({
  date,
  changeMonth,
  changeYear,
  decreaseMonth,
  increaseMonth,
  prevMonthButtonDisabled,
  nextMonthButtonDisabled,
  yearOptions,
}: ReactDatePickerCustomHeaderProps & {
  yearOptions: Array<{ value: string; label: string }>;
}) {
  const month = getMonth(date);
  const year = getYear(date);
  const selectedMonth =
    MONTH_OPTIONS.find((option) => option.value === String(month)) ?? MONTH_OPTIONS[month];
  const selectedYear =
    yearOptions.find((option) => option.value === String(year)) ??
    ({ value: String(year), label: String(year) } as const);

  return (
    <div className="lamatco-datepicker__custom-header">
      <button
        type="button"
        className="lamatco-datepicker__nav-btn"
        onClick={decreaseMonth}
        disabled={prevMonthButtonDisabled}
        aria-label="Mes anterior"
      >
        <span className="lamatco-datepicker__nav-icon lamatco-datepicker__nav-icon--prev" aria-hidden="true" />
      </button>

      <div className="lamatco-datepicker__header-selects">
        <div className="lamatco-datepicker__month-select-wrap">
          <SelectField
            inputId="datepicker-month"
            options={MONTH_OPTIONS}
            value={selectedMonth}
            onChange={(option) => {
              if (option) changeMonth(Number(option.value));
            }}
            isSearchable={false}
            isClearable={false}
            menuPortal={false}
            size="inline"
          />
        </div>

        <div className="lamatco-datepicker__year-select-wrap">
          <SelectField
            inputId="datepicker-year"
            options={yearOptions}
            value={selectedYear}
            onChange={(option) => {
              if (option) changeYear(Number(option.value));
            }}
            isSearchable={false}
            isClearable={false}
            menuPortal={false}
            size="inline"
          />
        </div>
      </div>

      <button
        type="button"
        className="lamatco-datepicker__nav-btn"
        onClick={increaseMonth}
        disabled={nextMonthButtonDisabled}
        aria-label="Mes siguiente"
      >
        <span className="lamatco-datepicker__nav-icon lamatco-datepicker__nav-icon--next" aria-hidden="true" />
      </button>
    </div>
  );
}

const DATE_FORMAT = 'dd/MM/yyyy';
const DATETIME_FORMAT = 'dd/MM/yyyy HH:mm';

function CalendarTriggerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type CustomDateInputProps = InputHTMLAttributes<HTMLInputElement>;

const CustomDateInput = forwardRef<HTMLInputElement, CustomDateInputProps>(
  function CustomDateInput({ value, onClick, placeholder, disabled, id, ...rest }, ref) {
    return (
      <div className="relative w-full">
        <input
          {...rest}
          ref={ref}
          id={id}
          value={value ?? ''}
          onClick={onClick}
          placeholder={placeholder}
          disabled={disabled}
          readOnly
          autoComplete="off"
          className="input-field w-full cursor-pointer pr-11 disabled:cursor-not-allowed"
        />
        <span
          className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-muted"
          aria-hidden="true"
        >
          <CalendarTriggerIcon />
        </span>
      </div>
    );
  },
);

interface DatePickerFieldBaseProps {
  inputId?: string;
  value: Date | null;
  onChange: (value: Date | null) => void;
  placeholder?: string;
  isDisabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  isClearable?: boolean;
}

interface DateOnlyPickerFieldProps extends DatePickerFieldBaseProps {
  withTime?: false;
}

interface DateTimePickerFieldProps extends DatePickerFieldBaseProps {
  withTime: true;
}

export type DatePickerFieldProps = DateOnlyPickerFieldProps | DateTimePickerFieldProps;

export function DatePickerField({
  inputId,
  value,
  onChange,
  placeholder,
  isDisabled = false,
  minDate,
  maxDate,
  isClearable = false,
  withTime = false,
}: DatePickerFieldProps) {
  const dateFormat = withTime ? DATETIME_FORMAT : DATE_FORMAT;
  const placeholderText = placeholder ?? (withTime ? 'Selecciona fecha y hora' : 'Selecciona fecha');
  const yearOptions = useMemo(() => buildYearOptions(minDate, maxDate), [minDate, maxDate]);
  const [calendarViewDate, setCalendarViewDate] = useState(() => value ?? new Date());

  const handleCalendarOpen = useCallback(() => {
    setCalendarViewDate(value ?? new Date());
  }, [value]);

  const handleCalendarViewChange = useCallback((date: Date) => {
    setCalendarViewDate(date);
  }, []);

  const isDayInViewMonth = useCallback(
    (date: Date) => isSameCalendarMonth(date, calendarViewDate),
    [calendarViewDate],
  );

  return (
    <div className="lamatco-datepicker-field w-full">
      <DatePicker
        selected={value}
        onChange={(date: Date | null) => onChange(date)}
        locale="es"
        dateFormat={dateFormat}
        placeholderText={placeholderText}
        disabled={isDisabled}
        minDate={minDate}
        maxDate={maxDate}
        isClearable={isClearable}
        showTimeSelect={withTime}
        timeFormat="HH:mm"
        timeIntervals={15}
        timeCaption="Hora"
        showPopperArrow={false}
        popperPlacement="bottom-start"
        filterDate={isDayInViewMonth}
        onMonthChange={handleCalendarViewChange}
        onYearChange={handleCalendarViewChange}
        onCalendarOpen={handleCalendarOpen}
        renderCustomHeader={(headerProps) => (
          <DatePickerCalendarHeader {...headerProps} yearOptions={yearOptions} />
        )}
        customInput={<CustomDateInput id={inputId} />}
        calendarClassName="lamatco-datepicker"
        popperClassName="lamatco-datepicker-popper"
      />
    </div>
  );
}

export function DateTimePickerField(props: Omit<DateOnlyPickerFieldProps, 'withTime'>) {
  return <DatePickerField {...props} withTime />;
}
