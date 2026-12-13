import { BottomSheet, DSText, Icon, Press, ds, useConfirm, useDS, type IconName } from '@/ui/inoveo';
import { useToast } from '@/ui';

import { usePostActions, useToggleSave, type Post } from '../api';

/**
 * Menu "•••" (protótipo): salvar, ocultar e denunciar; para o autor, apagar. Bloquear o autor vem por último (RN-CM-17).
 */
export function PostMenuSheet({ post, onClose }: { post: Post | null; onClose: () => void }) {
  const { c } = useDS();
  const toast = useToast();
  const confirm = useConfirm();
  const save = useToggleSave();
  const { hide, report, remove, block } = usePostActions();
  if (!post?.id) return <BottomSheet visible={false} onClose={onClose} title="" />;
  const id = post.id;
  const saved = !!post.viewer?.saved;
  const mine = !!post.viewer?.isAuthor;
  const done = (message: string) => ({ onSuccess: () => toast(message), onError: (error: Error) => toast(error.message) });

  const items: { icon: IconName; label: string; danger?: boolean; go: () => void | Promise<void> }[] = [
    {
      icon: saved ? 'bookmark-remove' : 'bookmark-border',
      label: saved ? 'Remover dos salvos' : 'Salvar publicação',
      go: () => save.mutate({ id, saved: !saved }, done(saved ? 'Removido dos salvos' : 'Publicação salva')),
    },
    ...(mine
      ? [
          {
            icon: 'delete-outline' as IconName,
            label: 'Apagar publicação',
            danger: true,
            go: async () => {
              if (await confirm('Apagar publicação?', 'Ela sai da comunidade para todos.', 'Apagar', { danger: true })) remove.mutate(id, done('Publicação apagada'));
            },
          },
        ]
      : [
          { icon: 'visibility-off' as IconName, label: 'Ocultar publicação', go: () => hide.mutate(id, done('Publicação ocultada')) },
          { icon: 'flag' as IconName, label: 'Denunciar', danger: true, go: () => report.mutate({ id, reason: 'Denúncia pelo app' }, done('Denúncia enviada')) },
          {
            icon: 'block' as IconName,
            label: `Bloquear ${post.author?.name ?? ''}`.trim(),
            danger: true,
            go: async () => {
              if (post.author?.id && (await confirm('Bloquear?', 'Vocês deixam de ver as publicações e os comentários um do outro.', 'Bloquear', { danger: true })))
                block.mutate(post.author.id, done('Usuário bloqueado'));
            },
          },
        ]),
  ];

  return (
    <BottomSheet visible onClose={onClose} title="Publicação">
      {items.map((item) => (
        <Press
          key={item.label}
          onPress={async () => {
            onClose();
            await item.go();
          }}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14, height: 52, paddingHorizontal: 8, borderRadius: 12 }}>
          <Icon name={item.icon} size={22} color={item.danger ? c.feedback.error : c.text.primary} />
          <DSText style={{ fontFamily: ds.fontFamily[600], fontSize: 15, color: item.danger ? c.feedback.error : c.text.primary }}>{item.label}</DSText>
        </Press>
      ))}
    </BottomSheet>
  );
}
