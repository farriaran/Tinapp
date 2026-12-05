import type { ReactNode } from "react";

export function colorAnimo(animo?: number | null) {
  if (animo == null) return "#c3c7da";
  if (animo >= 4) return "#22b8cf";
  if (animo === 3) return "#7c6cf0";
  return "#e05aa8";
}

export function etiquetaAnimo(animo?: number | null) {
  switch (animo) {
    case 5:
      return "Muy contento";
    case 4:
      return "Contento";
    case 3:
      return "Neutral";
    case 2:
      return "Triste";
    case 1:
      return "Enojado / desregulado";
    default:
      return "Sin registro";
  }
}

/** Carita de ánimo 1-5. */
export function MoodFace({ animo, size = 38 }: { animo?: number | null; size?: number }) {
  const c = colorAnimo(animo);
  const ink = "#2a2d52";
  let rasgos: ReactNode;
  switch (animo) {
    case 5:
      rasgos = (
        <>
          <path d="M12.5 17.5q2.5-3 5 0M22.5 17.5q2.5-3 5 0" />
          <path d="M14 23.5q6 5.5 12 0" />
        </>
      );
      break;
    case 4:
      rasgos = (
        <>
          <circle cx="15.5" cy="17" r="1.6" fill={ink} stroke="none" />
          <circle cx="24.5" cy="17" r="1.6" fill={ink} stroke="none" />
          <path d="M15 23.5q5 4.5 10 0" />
        </>
      );
      break;
    case 3:
      rasgos = (
        <>
          <path d="M13 17h5M22 17h5" />
          <path d="M15.5 25h9" />
        </>
      );
      break;
    case 2:
      rasgos = (
        <>
          <circle cx="15.5" cy="17" r="1.6" fill={ink} stroke="none" />
          <circle cx="24.5" cy="17" r="1.6" fill={ink} stroke="none" />
          <path d="M15.5 26q4.5-3.5 9 0" />
        </>
      );
      break;
    case 1:
      rasgos = (
        <>
          <path d="M12.5 14l5 2.2M27.5 14l-5 2.2" />
          <circle cx="16" cy="18.6" r="1.5" fill={ink} stroke="none" />
          <circle cx="24" cy="18.6" r="1.5" fill={ink} stroke="none" />
          <path d="M15 26.5q5-4.5 10 0" />
        </>
      );
      break;
    default:
      rasgos = <path d="M15 22h10" />;
  }
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="20" cy="20" r="17.5" fill="#fff" stroke={c} strokeWidth="2.2" />
      <circle cx="10.5" cy="23" r="2.6" fill="#f9d3e6" />
      <circle cx="29.5" cy="23" r="2.6" fill="#f9d3e6" />
      <g stroke={ink} strokeWidth="1.8">{rasgos}</g>
    </svg>
  );
}
