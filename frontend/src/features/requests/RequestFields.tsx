import { useState } from 'react';
import rules from '../../../../shared/requestRules.json';

const { categories, nameLimit, emailLimit, messageLimit } = rules;

type Details = { navn: string; epost: string; kategori: string; melding: string | null };

export function RequestFields({ initial }: { initial?: Details }) {
  const [message, setMessage] = useState(initial?.melding ?? '');
  return (
    <>
      <label>
        Navn
        <input
          name="navn"
          defaultValue={initial?.navn}
          type="text"
          maxLength={nameLimit}
          required
        />
      </label>
      <label>
        Skole-e-post
        <input
          name="epost"
          defaultValue={initial?.epost}
          type="email"
          maxLength={emailLimit}
          required
        />
      </label>
      <div className="field">
        <label htmlFor="request-category">Emne</label>
        <select
          id="request-category"
          name="kategori"
          required
          defaultValue={initial?.kategori ?? ''}
        >
          <option value="" disabled>
            Velg en kategori
          </option>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="request-message">Melding (valgfritt)</label>
        <textarea
          id="request-message"
          name="melding"
          rows={4}
          maxLength={messageLimit}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-describedby="message-limit"
        />
        <span className="field-hint" id="message-limit">
          {message.length} / {messageLimit} tegn
        </span>
      </div>
    </>
  );
}
