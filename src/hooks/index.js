/**
 * devclarity.dev — Custom Hooks
 * Decisions covered:
 *   #6  useUnsavedChanges — Unsaved changes warning
 *   #36 useDebounce       — Search/filter debouncing
 *   #20 useOptimistic     — Optimistic UI updates
 */

import { useState, useEffect, useRef, useCallback } from 'react';


/* ============================================================
   useUnsavedChanges — Decision #6
   Warns the user before navigating away with unsaved changes.

   Usage:
     const { markDirty, markClean, isDirty } = useUnsavedChanges();
     // Call markDirty() whenever the form changes
     // Call markClean() on successful save
   ============================================================ */
export function useUnsavedChanges(message = 'You have unsaved changes. Are you sure you want to leave?') {
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (!isDirty) return;
    function onBeforeUnload(e) {
      e.preventDefault();
      e.returnValue = message; // Required for Chrome
      return message;
    }
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty, message]);

  return {
    isDirty,
    markDirty:  () => setIsDirty(true),
    markClean:  () => setIsDirty(false),
  };
}


/* ============================================================
   useDebounce — Decision #36
   Debounces a value; avoids firing API calls on every keystroke.

   Usage:
     const debouncedSearch = useDebounce(searchTerm, 350);
     useEffect(() => { fetchResults(debouncedSearch); }, [debouncedSearch]);
   ============================================================ */
export function useDebounce(value, delayMs = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}


/* ============================================================
   useOptimistic — Decision #20
   Optimistically updates UI state and rolls back on error.

   Usage:
     const { state, update } = useOptimistic(initialItems);
     // update() sets state immediately and calls your async fn
     // On failure, rolls back and rethrows so you can toast
   ============================================================ */
export function useOptimistic(initialState) {
  const [state, setState] = useState(initialState);
  const prevRef = useRef(initialState);

  const update = useCallback(async (optimisticState, asyncFn) => {
    prevRef.current = state;
    setState(optimisticState);
    try {
      const result = await asyncFn();
      return result;
    } catch (err) {
      setState(prevRef.current); // Rollback
      throw err;                 // Let caller toast the error
    }
  }, [state]);

  return { state, setState, update };
}


/* ============================================================
   useFormValidation — Decisions #7, #8, #9
   Manages form state, per-field validation, dirty tracking,
   and submit guard.

   Usage:
     const form = useFormValidation({
       initialValues: { email: '', password: '' },
       validators: {
         email: (v) => !v.includes('@') ? 'Invalid email' : null,
         password: (v) => v.length < 8 ? 'Min 8 characters' : null,
       },
     });
   ============================================================ */
export function useFormValidation({ initialValues = {}, validators = {}, onSubmit } = {}) {
  const [values, setValues]   = useState(initialValues);
  const [errors, setErrors]   = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function setValue(field, value) {
    setValues(prev => ({ ...prev, [field]: value }));
  }

  function touchField(field) {
    setTouched(prev => ({ ...prev, [field]: true }));
    if (validators[field]) {
      const err = validators[field](values[field]);
      setErrors(prev => ({ ...prev, [field]: err || null }));
    }
  }

  function validateAll() {
    const newErrors = {};
    let valid = true;
    Object.keys(validators).forEach(field => {
      const err = validators[field](values[field]);
      if (err) { newErrors[field] = err; valid = false; }
    });
    setErrors(newErrors);
    setTouched(Object.keys(validators).reduce((acc, k) => ({ ...acc, [k]: true }), {}));
    return valid;
  }

  // Decision #9: isValid determines whether submit is enabled
  const isValid = Object.keys(validators).every(field => {
    const err = validators[field]?.(values[field]);
    return !err;
  });

  async function handleSubmit(e) {
    e?.preventDefault();
    if (!validateAll() || !onSubmit) return;
    setSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }

  return {
    values,
    errors,
    touched,
    submitting,
    isValid,
    setValue,
    touchField,
    handleSubmit,
    reset,
    // Helpers for binding to Input components:
    field: (name) => ({
      value: values[name] ?? '',
      onChange: (e) => setValue(name, e.target.value),
      onBlur: () => touchField(name),
      error: touched[name] ? errors[name] : null,
    }),
  };
}
