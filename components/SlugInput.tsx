"use client";

import { useState, useEffect } from "react";
import { useDebounce } from "use-debounce";
import { Input } from "@/components/ui/input";
import { Check, X, Loader2 } from "lucide-react";
import { SlugValidationResponse } from "@/lib/types";

interface SlugInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  isEditMode?: boolean;
}

export function SlugInput({
  value,
  onChange,
  placeholder = "my-blog-post",
  disabled = false,
  isEditMode = false,
}: SlugInputProps) {
  const [debouncedValue] = useDebounce(value, 500);
  const [validationState, setValidationState] = useState<{
    loading: boolean;
    valid: boolean;
    available: boolean;
    message: string;
  }>({
    loading: false,
    valid: false,
    available: false,
    message: "",
  });

  // Format input to valid slug format
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-") // Replace spaces with hyphens
      .replace(/[^a-z0-9-]/g, ""); // Remove invalid characters

    onChange(newValue);
  };

  // Validate slug when debounced value changes
  useEffect(() => {
    if (!debouncedValue || isEditMode) {
      return;
    }

    const validateSlug = async () => {
      setValidationState((prev) => ({ ...prev, loading: true }));
      try {
        const response = await fetch(
          `/api/posts/validate-slug/${debouncedValue}`
        );
        const data: SlugValidationResponse = await response.json();

        setValidationState({
          loading: false,
          valid: data.valid,
          available: data.available,
          message: data.message,
        });
      } catch (error) {
        setValidationState({
          loading: false,
          valid: false,
          available: false,
          message: "Error validating slug",
        });
      }
    };

    validateSlug();
  }, [debouncedValue, isEditMode]);

  const getIcon = () => {
    if (validationState.loading) {
      return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
    }

    if (!value) return null;

    if (validationState.valid && validationState.available) {
      return <Check className="w-4 h-4 text-green-500" />;
    }

    return <X className="w-4 h-4 text-red-500" />;
  };

  const getStatusMessage = () => {
    if (!value) return "";
    if (validationState.loading) return "Checking availability...";
    return validationState.message;
  };

  const statusColor = (() => {
    if (!value) return "text-muted-foreground";
    if (validationState.loading) return "text-blue-500";
    if (validationState.valid && validationState.available)
      return "text-green-500";
    return "text-red-500";
  })();

  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          disabled={disabled || isEditMode}
          className="pr-10"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {getIcon()}
        </div>
      </div>
      {getStatusMessage() && (
        <p className={`text-xs font-medium ${statusColor}`}>
          {getStatusMessage()}
        </p>
      )}
    </div>
  );
}
