import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, TextInput, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/ui';
import { Avatar, cardSurface, DSScreen, DSText, ds, EmptyState, Icon, IconButton, Press, useConfirm, useDS } from '@/ui/inoveo';

import { useCommentActions, useComments, usePost, type Comment, type Post } from '../api';
import { PostCard } from '../components/post-card';
import { PostMenuSheet } from '../components/post-menu-sheet';
import { initialsOf, postAge } from '../model/format';
import { firstName } from '../model/profile';

/** Lâmina pequena inclinada antes de "Ajudou …" (mesma marca do post). */
function Mark({ color }: { color: string }) {
  return <View style={{ width: 5, height: 14, borderRadius: 1, backgroundColor: color, transform: [{ skewX: '-26deg' }] }} />;
}

/**
 * Publicação aberta (mock "ComPost"; link `/community/post/[id]` e `/p/[id]`): voltar e "•••" no topo, a publicação em
 * destaque com "Dar força", as respostas na própria página (a que ajudou quem perguntou em placa, no topo) e o campo de
 * resposta fixo embaixo. Toque longo numa resposta: quem perguntou marca ou desmarca "ajudou"; o autor da resposta apaga.
 */
export function PostScreen() {
  const { c } = useDS();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = usePost(id);
  const [menuOpen, setMenuOpen] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/community'));

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={18}
      bottomInset={post.data ? 96 : 28}
      header={
        <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton icon="chevron-left" accessibilityLabel="Voltar" onPress={back} />
          {post.data ? <IconButton icon="more-horiz" accessibilityLabel="Mais opções" onPress={() => setMenuOpen(true)} /> : null}
        </View>
      }
      overlay={
        post.data ? (
          <>
            <ReplyBar post={post.data} bottom={insets.bottom} />
            <PostMenuSheet post={menuOpen ? post.data : null} onClose={() => setMenuOpen(false)} />
          </>
        ) : null
      }>
      {post.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
      {post.isError ? (
        <EmptyState icon="visibility-off" title="Publicação indisponível" message="Esta publicação não existe mais ou não está visível para você." />
      ) : null}
      {post.data ? (
        <>
          <PostCard post={post.data} detail />
          <Replies post={post.data} />
        </>
      ) : null}
    </DSScreen>
  );
}

/** Linha de resposta: tocável (toque longo) só quando há o que fazer; sem ação, uma View comum (sem o esmaecido do Press). */
function ReplyPress({ hint, onLongPress, style, children }: { hint?: string; onLongPress: () => void; style: ViewStyle; children: ReactNode }) {
  if (!hint) return <View style={style}>{children}</View>;
  return (
    <Press onLongPress={onLongPress} accessibilityHint={hint} pressedScale={1} style={style}>
      {children}
    </Press>
  );
}

/** "5 respostas" (pergunta) ou "2 comentários": a que ajudou em placa no topo, as outras em linhas. */
function Replies({ post }: { post: Post }) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const comments = useComments(post.id);
  const { remove, helpful } = useCommentActions(post.id);
  const items = comments.data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const question = post.kind === 'question';
  const total = post.commentsCount ?? items.length;
  const title = question ? (total === 1 ? '1 resposta' : `${total} respostas`) : total === 1 ? '1 comentário' : `${total} comentários`;
  const helpfulId = post.helpfulCommentId ?? items.find((m) => m.helpful)?.id;
  const best = items.find((m) => m.id === helpfulId);
  const rest = items.filter((m) => m.id !== helpfulId);
  const canMark = question && !!post.viewer?.isAuthor;

  const onLongPress = async (m: Comment) => {
    if (!m.id) return;
    if (canMark && !m.viewer?.isAuthor) {
      const marked = m.id === helpfulId;
      const ok = marked
        ? await confirm('Desmarcar a resposta?', 'Ela deixa de aparecer em destaque.', 'Desmarcar')
        : await confirm('Esta resposta ajudou?', 'Ela aparece em destaque, e a pessoa fica sabendo que ajudou.', 'Ajudou');
      if (ok) helpful.mutate(marked ? null : m.id, { onError: (error) => toast(error.message) });
      return;
    }
    if (m.viewer?.canDelete && (await confirm('Apagar comentário?', 'O comentário sai da publicação.', 'Apagar', { danger: true }))) {
      remove.mutate(m.id, { onError: (error) => toast(error.message) });
    }
  };
  const hint = (m: Comment) =>
    canMark && !m.viewer?.isAuthor ? 'Toque e segure para marcar se ajudou' : m.viewer?.canDelete ? 'Toque e segure para apagar' : undefined;

  return (
    <View style={{ gap: 12, marginTop: 6 }}>
      <DSText variant="sectionTitle" accessibilityRole="header">
        {title}
      </DSText>
      {comments.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
      {comments.isSuccess && !items.length ? (
        <DSText variant="label" tone="secondary">
          {question ? 'Ninguém respondeu ainda. Seja a primeira resposta.' : 'Nenhum comentário ainda. Seja o primeiro a comentar.'}
        </DSText>
      ) : null}
      {best ? (
        <ReplyPress
          onLongPress={() => onLongPress(best)}
          hint={hint(best)}
          style={{ ...cardSurface(c), borderRadius: ds.radius.card, paddingVertical: 16, paddingHorizontal: ds.layout.rowPaddingH, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <Mark color={ds.fixed.pulse.fill} />
            <DSText variant="metaStrong" tone="brand">{`Ajudou ${firstName(post.author?.name)}`}</DSText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Avatar initials={initialsOf(best.author?.name)} uri={best.author?.avatarUrl} size={32} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <DSText variant="value" numberOfLines={1}>
                {best.author?.name}
              </DSText>
              <DSText variant="meta">{postAge(best.createdAt)}</DSText>
            </View>
          </View>
          <DSText variant="commentText">{best.text}</DSText>
        </ReplyPress>
      ) : null}
      <View>
        {rest.map((m) => (
          <ReplyPress
            key={m.id}
            onLongPress={() => onLongPress(m)}
            hint={hint(m)}
            style={{ flexDirection: 'row', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.border.subtle }}>
            <Avatar initials={initialsOf(m.author?.name)} uri={m.author?.avatarUrl} size={32} />
            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
              <DSText variant="label" tone="secondary">
                <DSText variant="labelStrong">{m.author?.name}</DSText>
                {` · ${postAge(m.createdAt)}`}
              </DSText>
              <DSText variant="commentText">{m.text}</DSText>
            </View>
          </ReplyPress>
        ))}
      </View>
    </View>
  );
}

/** Campo de resposta fixo no rodapé, em vidro, com o botão de enviar em tinta (seta para cima). */
function ReplyBar({ post, bottom }: { post: Post; bottom: number }) {
  const { c } = useDS();
  const toast = useToast();
  const [draft, setDraft] = useState('');
  const { add } = useCommentActions(post.id);
  const text = draft.trim();
  const label = post.kind === 'question' ? 'Escreva uma resposta' : 'Escreva um comentário';
  const send = () => {
    if (!text || add.isPending) return;
    add.mutate(text, { onSuccess: () => setDraft(''), onError: (error) => toast(error.message) });
  };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingTop: 12,
          paddingHorizontal: 16,
          paddingBottom: Math.max(bottom, 12) + 6,
          backgroundColor: c.background.nav,
          borderTopWidth: 1,
          borderTopColor: c.border.subtle,
        }}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={send}
          placeholder={label}
          placeholderTextColor={c.text.tertiary}
          accessibilityLabel={label}
          maxLength={500}
          returnKeyType="send"
          style={{ ...ds.type.text, lineHeight: undefined, flex: 1, minWidth: 0, height: 48, borderRadius: 24, backgroundColor: c.layer.card, color: c.text.primary, paddingHorizontal: 18 }}
        />
        <Press
          onPress={send}
          disabled={!text || add.isPending}
          accessibilityRole="button"
          accessibilityLabel="Enviar resposta"
          style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.text.primary, alignItems: 'center', justifyContent: 'center', opacity: text ? 1 : 0.5 }}>
          {add.isPending ? <ActivityIndicator color={c.background.primary} /> : <Icon name="arrow-upward" size={20} color={c.background.primary} />}
        </Press>
      </View>
    </KeyboardAvoidingView>
  );
}
