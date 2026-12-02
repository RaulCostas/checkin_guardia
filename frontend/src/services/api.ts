import type {
  CheckinGuardiaRecord,
  CreateCheckinPayload,
} from '../types/checkin';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export async function guardarCheckin(
  payload: CreateCheckinPayload,
): Promise<CheckinGuardiaRecord> {
  const response = await fetch(`${API_BASE}/checkin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let detalle = 'No se pudo guardar el check-in en el servidor.';
    try {
      const errData = await response.json();
      if (Array.isArray(errData.message)) {
        detalle = errData.message.join(' ');
      } else if (typeof errData.message === 'string') {
        detalle = errData.message;
      }
    } catch {
      // ignore parse error
    }
    throw new Error(detalle);
  }

  return response.json();
}

export async function obtenerCheckinsAdmin(
  adminToken: string,
): Promise<CheckinGuardiaRecord[]> {
  const response = await fetch(`${API_BASE}/checkin`, {
    method: 'GET',
    headers: {
      'x-admin-token': adminToken,
    },
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error('UNAUTHORIZED');
  }

  if (!response.ok) {
    throw new Error('Error al consultar los registros del servidor.');
  }

  return response.json();
}
