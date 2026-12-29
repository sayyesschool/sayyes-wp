const RECAPTCHA_TIMEOUT = 5000;
const RECAPTCHA_ERROR_MESSAGE = 'Не удалось проверить отправку формы. Попробуйте ещё раз, позвоните нам или напишите в WhatsApp.';

export function getRecaptcha() {
    return new Promise((resolve, reject) => {
        const fail = () => reject(new Error(RECAPTCHA_ERROR_MESSAGE));
        const timeout = setTimeout(fail, RECAPTCHA_TIMEOUT);

        if (typeof grecaptcha === 'undefined') {
            clearTimeout(timeout);
            return fail();
        }

        grecaptcha.ready(() => {
            Promise.resolve(grecaptcha.execute(window.RECAPTCHA_KEY, { action: 'submit' }))
                .then(resolve, fail)
                .finally(() => clearTimeout(timeout));
        });
    });
}
