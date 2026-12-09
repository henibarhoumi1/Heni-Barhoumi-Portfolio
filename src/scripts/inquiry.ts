// The "Write" form on Contact: sends the message to Heni's back office, where it becomes a lead.
// Nothing loads until the form is used; with no JavaScript the email above still works.
export function initInquiry(): void {
  const form = document.querySelector<HTMLFormElement>('form[data-inquiry]');
  if (!form) return;
  const status = form.querySelector<HTMLElement>('.contact__status');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const say = (text: string) => { if (status) status.textContent = text; };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const value = (k: string) => String(data.get(k) ?? '').trim();
    if (!value('name') || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value('email')) || !value('message')) {
      say('(Name, email and a few words about the project, please)');
      return;
    }
    if (button) button.disabled = true;
    say('(Sending)');
    try {
      const res = await fetch(`${form.dataset.url}/rest/v1/rpc/submit_inquiry`, {
        method: 'POST',
        headers: { apikey: form.dataset.key ?? '', 'content-type': 'application/json' },
        body: JSON.stringify({
          p_name: value('name'), p_email: value('email'), p_phone: value('phone'), p_kind: value('kind'),
          p_budget: value('budget'), p_message: value('message'), p_trap: value('website'),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      say('(Thank you. Heni will write back soon.)');
    } catch {
      say('(That didn\'t go through. Try again, or email instead.)');
    } finally {
      if (button) button.disabled = false;
    }
  });
}
