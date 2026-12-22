import { useState } from 'react';
import { ActivityIndicator, ScrollView, TextInput, View } from 'react-native';

import { useToast } from '@/ui';
import { Avatar, BottomSheet, DSText, EmptyState, Icon, Press, ds, useConfirm, useDS } from '@/ui/inoveo';

import { useCommentActions, useComments, type Post } from '../api';
import { initialsOf, postAge } from '../model/format';

/** Comentários (protótipo): lista, "Seja o primeiro a comentar." e campo com enviar. Toque longo apaga (autor). */
export function CommentsSheet({ post, onClose }: { post: Post | null; onClose: () => void }) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const [draft, setDraft] = useState('');
  const comments = useComments(post?.id);
  const { add, remove } = useCommentActions(post?.id);
  const items = comments.data?.pages.flatMap((page) => page.items ?? []) ?? [];
  const total = post?.commentsCount ?? items.length;
  const text = draft.trim();

  const send = () => {
    if (!text || add.isPending) return;
    add.mutate(text, { onSuccess: () => setDraft(''), onError: (error) => toast(error.message, 'error') });
  };

  return (
    <BottomSheet visible={!!post} onClose={onClose} title="Comentários">
      <DSText variant="meta" style={{ marginTop: -6, marginBottom: 6 }}>
        {total} {total === 1 ? 'comentário' : 'comentários'}
      </DSText>
      <ScrollView style={{ maxHeight: 340 }} contentContainerStyle={{ gap: 16, paddingVertical: 4 }}>
        {comments.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
        {items.map((comment) => (
          <Press
            key={comment.id}
            disabled={!comment.viewer?.canDelete}
            onLongPress={async () => {
              if (!comment.id || !(await confirm('Apagar comentário?', 'O comentário sai da publicação.', 'Apagar', { danger: true }))) return;
              remove.mutate(comment.id, { onError: (error) => toast(error.message, 'error') });
            }}
            accessibilityHint={comment.viewer?.canDelete ? 'Toque e segure para apagar' : undefined}
            pressedScale={1}
            style={{ flexDirection: 'row', gap: ds.spacing.md, alignItems: 'flex-start' }}>
            <Avatar initials={initialsOf(comment.author?.name)} size={32} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <DSText variant="meta">
                <DSText variant="meta" tone="primary">
                  {comment.author?.name}
                </DSText>
                {` · ${postAge(comment.createdAt)}`}
              </DSText>
              <DSText variant="text" style={{ marginTop: 2 }}>
                {comment.text}
              </DSText>
            </View>
          </Press>
        ))}
        {comments.isSuccess && !items.length ? (
          <EmptyState inline icon="chat-bubble-outline" iconColor={c.data.community} message="Nenhum comentário ainda. Seja o primeiro a comentar." />
        ) : null}
      </ScrollView>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, marginHorizontal: -4, paddingTop: 10, borderTopWidth: 1, borderColor: c.border.subtle }}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={send}
          placeholder="Escreva um comentário…"
          placeholderTextColor={c.text.tertiary}
          accessibilityLabel="Escreva um comentário"
          maxLength={500}
          returnKeyType="send"
          style={{ ...ds.type.text, lineHeight: undefined, flex: 1, minWidth: 0, height: 44, borderRadius: 22, backgroundColor: c.layer.raised, color: c.text.primary, paddingHorizontal: 16 }}
        />
        <Press
          onPress={send}
          disabled={!text || add.isPending}
          accessibilityRole="button"
          accessibilityLabel="Enviar comentário"
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: text ? c.brand.primary : c.layer.raised, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="send" size={20} color={text ? c.background.primary : c.text.secondary} />
        </Press>
      </View>
    </BottomSheet>
  );
}
