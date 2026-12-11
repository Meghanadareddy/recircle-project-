import * as React from "react"
import { cn } from "@/lib/utils"
import {
  Select as ShadcnSelectRoot,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from './select'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, helperText, leftIcon, rightIcon, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {label}
          </label>
        )}
        <div className="relative flex items-center w-full">
          {leftIcon && (
            <div className="absolute left-3 text-zinc-400 pointer-events-none flex items-center justify-center">
              {leftIcon}
            </div>
          )}
          <input
            type={type}
            id={inputId}
            ref={ref}
            className={cn(
              "flex h-9 w-full rounded-sm border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
              leftIcon && "pl-9",
              rightIcon && "pr-9",
              error && "border-red-500 focus:ring-red-500",
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 text-zinc-400 flex items-center justify-center">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="text-[11px] font-medium text-red-500">{error}</p>}
        {helperText && !error && <p className="text-[11px] text-zinc-500">{helperText}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label htmlFor={textareaId} className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {label}
          </label>
        )}
        <textarea
          id={textareaId}
          ref={ref}
          className={cn(
            "flex min-h-[80px] w-full rounded-sm border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
            error && "border-red-500 focus:ring-red-500",
            className
          )}
          {...props}
        />
        {error && <p className="text-[11px] font-medium text-red-500">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectProps {
  id?: string;
  label?: string;
  error?: string;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  value?: string | number;
  defaultValue?: string | number;
  options?: SelectOption[];
  onChange?: (e: any) => void;
  onValueChange?: (value: string) => void;
  children?: React.ReactNode;
  name?: string;
  required?: boolean;
}

export const Select: React.FC<SelectProps> = ({
  className,
  label,
  error,
  options,
  children,
  id,
  value,
  defaultValue,
  placeholder,
  disabled,
  onChange,
  onValueChange,
  name,
}) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  const currentValue = value !== undefined && value !== null ? String(value) : undefined;
  const defaultVal = defaultValue !== undefined && defaultValue !== null ? String(defaultValue) : undefined;

  const handleValueChange = (val: string | null) => {
    const stringVal = val ?? '';
    if (onValueChange) {
      onValueChange(stringVal);
    }
    if (onChange) {
      onChange({ target: { value: stringVal, name } });
    }
  };

  let selectItems: React.ReactNode = null;
  if (options) {
    selectItems = options.map((opt) => (
      <SelectItem
        key={String(opt.value)}
        value={String(opt.value)}
        className="text-xs text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:bg-emerald-50 dark:focus:bg-emerald-950/40 rounded-xs cursor-pointer py-2 px-3"
      >
        {opt.label}
      </SelectItem>
    ));
  } else if (children) {
    selectItems = React.Children.map(children, (child) => {
      if (React.isValidElement(child)) {
        const props = (child as React.ReactElement<any>).props;
        const val = props.value !== undefined ? String(props.value) : '';
        const textLabel = props.children || val;
        return (
          <SelectItem
            key={val}
            value={val}
            className="text-xs text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:bg-emerald-50 dark:focus:bg-emerald-950/40 rounded-xs cursor-pointer py-2 px-3"
          >
            {textLabel}
          </SelectItem>
        );
      }
      return null;
    });
  }

  let selectedDisplayLabel = placeholder;
  if (currentValue !== undefined && options) {
    const foundOpt = options.find((o) => String(o.value) === currentValue);
    if (foundOpt) {
      selectedDisplayLabel = foundOpt.label;
    }
  }

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          {label}
        </label>
      )}
      <ShadcnSelectRoot
        value={currentValue}
        defaultValue={defaultVal}
        onValueChange={handleValueChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={selectId}
          className={cn(
            "flex h-9 w-full rounded-sm border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors shadow-xs justify-between items-center",
            error && "border-red-500 focus:ring-red-500",
            className
          )}
        >
          <SelectValue placeholder={selectedDisplayLabel || placeholder || "-- Select --"} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} side="bottom" sideOffset={4} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl rounded-sm p-1 z-[100] max-h-60 overflow-y-auto">
          {selectItems}
        </SelectContent>
      </ShadcnSelectRoot>
      {error && <p className="text-[11px] font-medium text-red-500">{error}</p>}
    </div>
  );
};

export { Input };
