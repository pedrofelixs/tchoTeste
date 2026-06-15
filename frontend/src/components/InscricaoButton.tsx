import React, { useEffect, useState } from 'react';
import { inscreverAcaoSocial, desincreverAcaoSocial } from '../services/api';

interface InscricaoButtonProps {
    acaoId: string | number;
    userRole?: string;
    jaInscrito?: boolean;
}

export const InscricaoButton: React.FC<InscricaoButtonProps> = ({ acaoId, userRole, jaInscrito = false }) => {
    const [loading, setLoading] = useState(false);
    const [inscrito, setInscrito] = useState(jaInscrito);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    useEffect(() => {
        setInscrito(jaInscrito);
    }, [jaInscrito]);

    if (userRole !== 'voluntario') return null;

    const handleInscrever = async () => {
        setLoading(true);
        setFeedback(null);
        try {
            const response = await inscreverAcaoSocial(acaoId);
            setInscrito(true);
            setFeedback({ type: 'success', message: response?.message || 'Inscrição realizada com sucesso!' });
        } catch (error: unknown) {
            const msg = error instanceof Error ? error.message : 'Erro ao realizar inscrição.';
            setFeedback({ type: 'error', message: msg });
        } finally {
            setLoading(false);
        }
    };

    const handleDesincrever = async () => {
        setLoading(true);
        setFeedback(null);
        try {
            await desincreverAcaoSocial(acaoId);
            setInscrito(false);
            setFeedback({ type: 'success', message: 'Inscrição cancelada com sucesso.' });
        } catch (error: unknown) {
            const msg = error instanceof Error ? error.message : 'Erro ao cancelar inscrição.';
            setFeedback({ type: 'error', message: msg });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {inscrito ? (
                <button
                    onClick={handleDesincrever}
                    disabled={loading}
                    style={{
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.7 : 1,
                        width: '100%',
                        padding: '10px',
                        borderRadius: '25px',
                        fontWeight: 600,
                        background: '#fee2e2',
                        color: '#dc2626',
                        border: '1.5px solid #fca5a5',
                        fontSize: '14px',
                    }}
                >
                    {loading ? 'Processando...' : 'Desinscrever-me'}
                </button>
            ) : (
                <button
                    onClick={handleInscrever}
                    disabled={loading}
                    className="btn-primary"
                    style={{
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.7 : 1,
                        width: '100%',
                        padding: '10px',
                        borderRadius: '25px',
                        fontWeight: 600,
                    }}
                >
                    {loading ? 'Processando...' : 'Quero me inscrever'}
                </button>
            )}

            {feedback && (
                <div style={{
                    padding: '10px', borderRadius: '6px', fontSize: '13px',
                    backgroundColor: feedback.type === 'success' ? '#d4edda' : '#f8d7da',
                    color: feedback.type === 'success' ? '#155724' : '#721c24',
                }}>
                    {feedback.message}
                </div>
            )}
        </div>
    );
};
