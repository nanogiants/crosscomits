import '@testing-library/jest-dom';

import { screen } from '@testing-library/dom';
import { render } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { apiService } from '../../services/api';

import { LoginForm } from './LoginForm';

describe('LoginForm.tsx', () => {
  const apiLoginSpy = vi.spyOn(apiService.auth, 'login');
  apiLoginSpy.mockImplementation(async () => {
    return {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      user: {} as any,
      access_token: 'abcd-defg-hijk',
    };
  });

  it('should redirect on login', async () => {
    render(
      <LoginForm
        onSubmit={() => {
          //
        }}
        submitDisabled={false}
      />,
    );

    const mail = 'd.simmons@sci-fi.org';
    const pw = 'hyperion';
    const mailInput = screen.getByLabelText(/mail/i);
    const pwInput = screen.getByLabelText(/passwort/i);

    await userEvent.clear(mailInput);
    await userEvent.clear(pwInput);

    await userEvent.click(mailInput);
    await userEvent.keyboard(mail);
    await userEvent.click(pwInput);
    await userEvent.keyboard(pw);

    // sanity check that values where inserted
    expect(mailInput).toHaveDisplayValue([mail]);
    expect(pwInput).toHaveDisplayValue([pw]);
  });
});
