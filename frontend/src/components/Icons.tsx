import type { ReactNode } from 'react';

interface IconProps {
  className?: string;
  sw?: number;
}

function SvgBase({
  children,
  className = 'w-5 h-5',
  sw = 2,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function IconTermometro(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M14 14.76V4a2 2 0 0 0-4 0v10.76a4 4 0 1 0 4 0z" />
      <path d="M12 9v7" />
    </SvgBase>
  );
}

export function IconRadar(props: IconProps) {
  return (
    <SvgBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <path d="M12 12l6-6" />
      <circle cx="12" cy="12" r="1" />
    </SvgBase>
  );
}

export function IconBrujula(props: IconProps) {
  return (
    <SvgBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </SvgBase>
  );
}

export function IconBateria(props: IconProps) {
  return (
    <SvgBase {...props}>
      <rect x="2" y="7" width="17" height="10" rx="2" />
      <path d="M22 11v2" />
      <path d="M6 10v4M10 10v4" />
    </SvgBase>
  );
}

export function IconEscudo(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </SvgBase>
  );
}

export function IconCorazon(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1z" />
    </SvgBase>
  );
}

export function IconTelefono(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </SvgBase>
  );
}

export function IconDescargar(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M12 3v12" />
      <path d="M7 10l5 5 5-5" />
      <path d="M5 21h14" />
    </SvgBase>
  );
}

export function IconCopiar(props: IconProps) {
  return (
    <SvgBase {...props}>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </SvgBase>
  );
}

export function IconEnviar(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M22 2L11 13" />
      <path d="M22 2l-7 20-4-9-9-4z" />
    </SvgBase>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M20 6L9 17l-5-5" />
    </SvgBase>
  );
}

export function IconCandado(props: IconProps) {
  return (
    <SvgBase {...props}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </SvgBase>
  );
}

export function IconCamara(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </SvgBase>
  );
}

export function IconFlechaDer(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </SvgBase>
  );
}

export function IconFlechaIzq(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </SvgBase>
  );
}

export function IconReloj(props: IconProps) {
  return (
    <SvgBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </SvgBase>
  );
}

export function IconViento(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M3 8h11a3 3 0 1 0-3-3" />
      <path d="M3 12h16a3 3 0 1 1-3 3" />
      <path d="M3 16h7" />
    </SvgBase>
  );
}

export function IconBalanza(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M12 3v18M5 21h14" />
      <path d="M5 7h14" />
      <path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z" />
    </SvgBase>
  );
}

export function IconSol(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />
    </SvgBase>
  );
}

export function IconTabla(props: IconProps) {
  return (
    <SvgBase {...props}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M9 4v16" />
    </SvgBase>
  );
}

export function IconImpresora(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M6 9V2h12v7" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </SvgBase>
  );
}

export function IconPdf(props: IconProps) {
  return (
    <SvgBase {...props}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M9 15h6" />
      <path d="M9 11h2" />
    </SvgBase>
  );
}

export function AvatarMedico() {
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <rect width="120" height="120" fill="#dbeafe" />
      <circle cx="60" cy="46" r="20" fill="#1e3a8a" />
      <path d="M20 120c4-26 21-38 40-38s36 12 40 38z" fill="#1e3a8a" />
      <path
        d="M48 84v12a12 12 0 0 0 24 0V84"
        stroke="#7dd3fc"
        strokeWidth="3"
        fill="none"
      />
      <circle cx="72" cy="84" r="3" fill="#7dd3fc" />
    </svg>
  );
}

export function TrazoEcg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 120"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <path
        className="ckg-ecg"
        d="M0 70 H120 l12 -8 l10 8 H190 l9 -48 l12 86 l10 -50 l7 10 H300 l14 -10 l14 10 H470 l9 -48 l12 86 l10 -50 l7 10 H580 l14 -10 l14 10 H800"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function getNivelIcon(nivelNumero: number) {
  switch (nivelNumero) {
    case 1:
      return IconTermometro;
    case 2:
      return IconRadar;
    case 3:
      return IconBrujula;
    case 4:
      return IconBateria;
    default:
      return IconEscudo;
  }
}
