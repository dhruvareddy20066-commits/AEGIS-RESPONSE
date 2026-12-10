import { useState, type FormEvent } from 'react';
import { api } from './api';

interface Field {
  name: string;
  label: string;
  value?: string | number;
  min?: number;
  max?: number;
  options?: string[][];
}
interface Props {
  path: string;
  submit: string;
  fields: Field[];
  refresh: () => Promise<void>;
  remove?: string;
}
export function Edit({ path, submit, fields, refresh, remove }: Props) {
  const [message, setMessage] = useState('');
  const send = async (body: object) => {
    try {
      await api(path, body);
      setMessage('Saved.');
      await refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    }
  };
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void send(Object.fromEntries(new FormData(e.currentTarget)));
  };
  return (
    <form onSubmit={onSubmit} className="mt-3 grid items-end gap-2 sm:grid-cols-3">
      {fields.map((f) => (
        <label key={f.name} className="text-sm">
          {f.label}
          {f.options ? (
            <select className="field" name={f.name}>
              {f.options.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          ) : (
            <input
              className="field"
              name={f.name}
              type={f.max === undefined ? 'text' : 'number'}
              defaultValue={f.value}
              min={f.min}
              max={f.max}
              minLength={f.max === undefined ? 3 : undefined}
              required
            />
          )}
        </label>
      ))}
      <button className="btn">{submit}</button>
      {remove && (
        <button
          type="button"
          className="btn"
          onClick={() => confirm(`${remove}?`) && void send({ remove: true })}
        >
          {remove}
        </button>
      )}
      <p role="status" className="text-sm">
        {message}
      </p>
    </form>
  );
}
