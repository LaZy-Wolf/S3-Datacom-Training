import { useState } from "react";

export default function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [touchedFields, setTouchedFields] = useState({});
  const [serverErrors, setServerErrors] = useState({});

  const validationErrors = validate(values);
  const fieldNames = Object.keys(initialValues);

  const errors = {};
  for (const fieldName of fieldNames) {
    const message = serverErrors[fieldName] ?? (touchedFields[fieldName] ? validationErrors[fieldName] : undefined);
    if (message) errors[fieldName] = message;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setServerErrors((currentErrors) => ({ ...currentErrors, [name]: undefined }));
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouchedFields((currentTouched) => ({ ...currentTouched, [name]: true }));
  }

  function validateAllFields(formElement) {
    setTouchedFields(Object.fromEntries(fieldNames.map((fieldName) => [fieldName, true])));
    const firstInvalidField = fieldNames.find((fieldName) => validationErrors[fieldName]);
    if (firstInvalidField) formElement.elements[firstInvalidField]?.focus();
    return !firstInvalidField;
  }

  return { values, errors, handleChange, handleBlur, validateAllFields, setServerErrors };
}
