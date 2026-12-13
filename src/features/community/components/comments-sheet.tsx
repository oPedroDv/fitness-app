import { useState } from 'react';
import { ActivityIndicator, ScrollView, TextInput, View } from 'react-native';

import { useToast } from '@/ui';
import { BottomSheet, DSText, Icon, Press, ds, useConfirm, useDS } from '@/ui/inoveo';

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
    add.mutate(text, { onSuccess: () => setDraft(''), onError: (error) => toast(error.message) });
  };

  return (
    <BottomSheet visible={!!post} onClose={onClose} title="Comentários">
      <DSText style={{ marginTop: -6, marginBottom: 6, fontFamily: ds.fontFamily[500], fontSize: 12.5, color: c.text.secondary }}>
        {total} {total === 1 ? 'comentário' : 'comentários'}
      </DSText>
      <ScrollView style={{ maxHeight: 340 }} contentContainerStyle={{ gap: 16, paddingVertical: 4 }}>
        {comments.isPending ? <ActivityIndicator color={c.brand.primary} /> : null}
        {items.map((comment) => (
          <Press
            key={comment.id}
            disabled={!comment.viewer?.canDelete}
            onLongPress={async () => {
              if (!comment.id || !(await confirm('Apagar comentário?', 'O comentário sai da publicação.', 'Apagar', { danger: true }))) return;
              remove.mutate(comment.id, { onError: (error) => toast(error.message) });
            }}
            accessibilityHint={comment.viewer?.canDelete ? 'Toque e segure para apagar' : undefined}
            pressedScale={1}
            style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.surface.elevated, alignItems: 'center', justifyContent: 'center' }}>
              <DSText style={{ fontFamily: ds.fontFamily[700], fontSize: 11, color: c.brand.primary }}>{initialsOf(comment.author?.name)}</DSText>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <DSText style={{ fontSize: 12.5 }}>
                <DSText style={{ fontFamily: ds.fontFamily[600], fontSize: 12.5 }}>{comment.author?.name}</DSText>
                <DSText style={{ fontFamily: ds.fontFamily[500], fontSize: 12.5, color: c.text.secondary }}> · {postAge(comment.createdAt)}</DSText>
              </DSText>
              <DSText style={{ marginTop: 2, fontFamily: ds.fontFamily[500], fontSize: 14, lineHeight: 19.6 }}>{comment.text}</DSText>
            </View>
          </Press>
        ))}
        {comments.isSuccess && !items.length ? (
          <DSText style={{ paddingVertical: 16, textAlign: 'center', fontFamily: ds.fontFamily[500], fontSize: 13, color: c.text.secondary }}>
            Seja o primeiro a comentar.
          </DSText>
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
          style={{ flex: 1, minWidth: 0, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.border.subtle, backgroundColor: c.background.input, color: c.text.primary, paddingHorizontal: 16, fontFamily: ds.fontFamily[500], fontSize: 14 }}
        />
        <Press
          onPress={send}
          disabled={!text || add.isPending}
          accessibilityRole="button"
          accessibilityLabel="Enviar comentário"
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: text ? c.brand.primary : c.surface.elevated, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="send" size={20} color={text ? c.background.primary : c.text.tertiary} />
        </Press>
      </View>
    </BottomSheet>
  );
}
