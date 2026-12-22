/**
 * Reanimated e Worklets sem o módulo nativo nos testes (microinterações, ADR 0004 do app). O mock do próprio
 * Reanimated 4 inicializa o módulo nativo e falha no Jest; este devolve o estado final das animações na hora.
 */
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));

jest.mock('react-native-reanimated', () => {
  const RN = require('react-native');
  const now = (value) => value;
  const easingFn = () => (t) => t;
  const Animated = {
    View: RN.View,
    Text: RN.Text,
    Image: RN.Image,
    ScrollView: RN.ScrollView,
    FlatList: RN.FlatList,
    createAnimatedComponent: (component) => component,
  };
  const layoutAnimation = new Proxy(
    () => undefined,
    { get: () => layoutAnimation, apply: () => layoutAnimation },
  );
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    useSharedValue: (value) => ({ value, get: () => value, set: () => undefined }),
    useAnimatedStyle: (fn) => fn(),
    useAnimatedProps: (fn) => fn(),
    useDerivedValue: (fn) => ({ value: fn() }),
    useAnimatedReaction: () => undefined,
    useAnimatedRef: () => ({ current: null }),
    useReducedMotion: () => false,
    withTiming: now,
    withSpring: now,
    withDecay: now,
    withDelay: (_delay, value) => value,
    withRepeat: now,
    withSequence: (...values) => values[values.length - 1],
    cancelAnimation: () => undefined,
    runOnJS: (fn) => fn,
    measure: () => null,
    interpolate: (_value, _input, output) => output[0],
    interpolateColor: (_value, _input, output) => output[0],
    Extrapolation: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
    Easing: { bezier: easingFn, linear: (t) => t, ease: (t) => t, inOut: () => (t) => t, out: () => (t) => t, in: () => (t) => t },
    ReduceMotion: { System: 'system', Always: 'always', Never: 'never' },
    LinearTransition: layoutAnimation,
    FadeIn: layoutAnimation,
    FadeOut: layoutAnimation,
    FadeInDown: layoutAnimation,
  };
});

// Vidro só no iPhone: nos testes, sem o módulo nativo (GlassView e GlassContainer viram View).
jest.mock('expo-glass-effect', () => {
  const { View } = require('react-native');
  return { GlassView: View, GlassContainer: View, isLiquidGlassAvailable: () => false, isGlassEffectAPIAvailable: () => false };
});
