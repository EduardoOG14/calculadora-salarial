import { Alert, Platform, Share } from 'react-native';

/**
 * Comparte texto salarial usando el menú nativo (Android/iOS),
 * Web Share API (Safari iPhone HTTPS) o enlace directo wa.me en navegador.
 */
export async function shareSalaryText(text, title = 'Comprobante Salarial') {
  if (Platform.OS !== 'web') {
    await Share.share({ message: text, title });
    return;
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return;
    } catch (err) {
      // Si el usuario canceló la hoja de compartir en Safari, no abrir otra ventana
      if (err && err.name === 'AbortError') return;
    }
  }

  const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
  if (typeof window !== 'undefined') {
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }
}

/**
 * Muestra un diálogo de confirmación compatible con Android/iOS y Web/Safari.
 */
export function confirmAction(title, message, confirmLabel, onConfirm) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Cancelar', style: 'cancel' },
    {
      text: confirmLabel,
      style: 'destructive',
      onPress: onConfirm,
    },
  ]);
}
