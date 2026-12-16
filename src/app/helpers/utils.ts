import { FormGroup } from '@angular/forms';
import { Dictionary } from '../core/i18n/es';

export class FormUtils {


  static isValidField(form: FormGroup, field: string): boolean | null {
    const control = form.get(field);
    return !!(control?.errors && control?.touched);
  }

  static getFieldError(
    form: FormGroup,
    field: string,
    messages: Dictionary['validation'],
  ): string | null {

    const control = form.get(field);

    if (!control || !control.errors || !control.touched) {
      return null;
    }

    const errors = control.errors;

    for (const key of Object.keys(errors)) {
      switch (key) {
        case 'required':
          return messages.required;

        case 'minlength':
          const minLengthError = errors['minlength'];
          return messages.minLength(minLengthError.requiredLength);

        case 'email':
          return messages.email;
      }
    }

    return null;
  }
}
