import { getRecaptcha } from '../scripts/recaptcha';
import { getUTM } from '../scripts/utm';

import Component from './component';

const valueMap = {
    'true': true,
    'false': false,
    'yes': true,
    'no': false,
};

export default class Form extends Component {
    static name = 'form';

    static get classes() {
        return {
            root: this.name
        };
    }

    loading = false;

    constructor(element) {
        super(element);

        this.element.addEventListener('submit', this.handleSubmit.bind(this));
        this.submitButton = this.getElement('button[type="submit"]');
    }

    handleSubmit(event) {
        event.preventDefault();

        setTimeout(() => {
            this.element.querySelectorAll('.input').forEach(input => {
                input.value = input.value.trim();
            });

            const isValid = this.element.reportValidity();

            if (!isValid) return;

            const formData = new FormData(this.element);
            const data = Array.from(formData.entries())
                .reduce((data, [key, _value]) => {
                    const value = valueMap[_value.toLowerCase()] || _value;

                    if (key.includes('.')) {
                        const [parent, child] = key.split('.');
                        if (!data[parent]) data[parent] = {};
                        data[parent][child] = value;
                    } else {
                        data[key] = value;
                    }
                    return data;
                }, {});

            this.setLoading(true);

            getRecaptcha()
                .then(captchaToken => fetch(REQUEST_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json; charset=utf-8',
                    },
                    body: JSON.stringify({
                        ...data,
                        utm: getUTM(),
                        captchaToken
                    })
                }))
                .then(response => response.json())
                .then(response => {
                    if (!response.ok) throw response;

                    window.dispatchEvent(new CustomEvent(`${this.constructor.name}.sent`));
                }).catch(error => {
                    window.dispatchEvent(new CustomEvent(`${this.constructor.name}.error`, {
                        detail: error
                    }));
                }).finally(() => {
                    this.setLoading(false);
                    this.element.reset();
                });
        }, 0);
    }

    setLoading(isLoading = true) {
        this.loading = isLoading;
        this.submitButton.disabled = isLoading;
        this.submitButton.toggleAttribute('data-loading', isLoading);
    }
}

export class CallbackForm extends Form {
    static name = 'callback-form';
}

export class RequestForm extends Form {
    static name = 'request-form';
}

