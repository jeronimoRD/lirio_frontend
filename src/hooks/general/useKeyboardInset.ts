import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import {
  Keyboard,
  Platform,
  TextInput,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

/** Métodos nativos necesarios para medir una vista en pantalla. */
type Measurable = {
  measureInWindow: (
    callback: (x: number, y: number, width: number, height: number) => void,
  ) => void;
};

/** Métodos que necesita un ScrollView para ajustar el campo enfocado. */
type Scrollable = Measurable & {
  scrollTo: (options: { y: number; animated?: boolean }) => void;
};

const SHOW = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
const HIDE = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

// Aire entre el campo enfocado y el borde superior del teclado.
const FIELD_MARGIN = 28;
// Espera breve para que el sistema termine de acomodar la ventana.
const SETTLE_MS = 90;

/**
 * Calcula cuánto tapa el teclado a la vista referenciada.
 * La referencia debe apuntar a una vista estable que no se desplace al aplicar
 * el inset; por ejemplo, el contenedor raíz de un modal.
 */
export function useKeyboardInset<T extends Measurable>(
  ref: RefObject<T | null>,
  enabled = true,
): number {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setInset(0);
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;

    const show = Keyboard.addListener(SHOW, (event) => {
      const keyboardTop = event.endCoordinates.screenY;
      if (timer) clearTimeout(timer);

      timer = setTimeout(() => {
        ref.current?.measureInWindow((_x, y, _width, measuredHeight) => {
          setInset(Math.max(0, Math.round(y + measuredHeight - keyboardTop)));
        });
      }, SETTLE_MS);
    });

    const hide = Keyboard.addListener(HIDE, () => {
      if (timer) clearTimeout(timer);
      setInset(0);
    });

    return () => {
      if (timer) clearTimeout(timer);
      show.remove();
      hide.remove();
    };
  }, [ref, enabled]);

  return inset;
}

/**
 * Para ScrollViews con formularios: devuelve el inset inferior y las props
 * necesarias para mantener visible el campo enfocado al abrirse el teclado.
 * `getOffset` es opcional para obtener el offset desde un shared value.
 */
export function useKeyboardScroll<T extends Scrollable>(
  scrollRef: RefObject<T | null>,
  getOffset?: () => number,
) {
  const inset = useKeyboardInset(scrollRef);
  const offsetRef = useRef(0);
  const getOffsetRef = useRef(getOffset);

  useEffect(() => {
    getOffsetRef.current = getOffset;
  }, [getOffset]);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offsetRef.current = event.nativeEvent.contentOffset.y;
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const show = Keyboard.addListener(SHOW, (event) => {
      const keyboardTop = event.endCoordinates.screenY;
      if (timer) clearTimeout(timer);

      // Da tiempo a que se aplique el inset antes de calcular el desplazamiento.
      timer = setTimeout(() => {
        const field = TextInput.State.currentlyFocusedInput?.();

        field?.measureInWindow((_x, y, _width, fieldHeight) => {
          const overlap = y + fieldHeight + FIELD_MARGIN - keyboardTop;
          if (overlap <= 0) return;

          const currentOffset = getOffsetRef.current
            ? getOffsetRef.current()
            : offsetRef.current;

          scrollRef.current?.scrollTo({
            y: currentOffset + overlap,
            animated: true,
          });
        });
      }, SETTLE_MS + 140);
    });

    return () => {
      if (timer) clearTimeout(timer);
      show.remove();
    };
  }, [scrollRef]);

  return {
    inset,
    scrollProps: {
      onScroll,
      scrollEventThrottle: 16 as const,
      keyboardShouldPersistTaps: 'handled' as const,
      keyboardDismissMode: 'on-drag' as const,
    },
  };
}
