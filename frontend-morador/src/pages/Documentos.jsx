import { useEffect, useState } from 'react';
import { documentos } from '../api';

export default function Documentos() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    documentos.listar().then(({ data }) => setLista(data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-in">
      <h1 style={{ fontSize: '1.75rem', marginBottom: '2rem' }}>Documentos</h1>
      {loading ? <p>Carregando...</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {lista.map((d) => (
            <a
              key={d.id}
              href={d.arquivo_url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'block',
                padding: '1.5rem',
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius)',
                border: '1px solid rgba(255,255,255,0.06)',
                color: 'var(--text)',
                textDecoration: 'none',
              }}
            >
              <strong>{d.titulo}</strong>
              <p style={{ marginTop: 4, color: 'var(--text-muted)', fontSize: 14 }}>{d.descricao || d.tipo}</p>
            </a>
          ))}
          {!lista.length && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum documento disponível</p>}
        </div>
      )}
    </div>
  );
}
