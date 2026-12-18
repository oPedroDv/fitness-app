import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { DSScreen, DSStackHeader, ds, EmptyState, useDS } from '@/ui/inoveo';

import { usePost } from '../api';
import { CommentsSheet } from '../components/comments-sheet';
import { PostCard } from '../components/post-card';
import { PostMenuSheet } from '../components/post-menu-sheet';

/** Post aberto pelo link compartilhado (`/community/post/[id]`): abre com os comentários. */
export function PostScreen() {
  const { c } = useDS();
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = usePost(id);
  const [commentsOpen, setCommentsOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/community'));

  return (
    <DSScreen
      padding={ds.layout.screenMargin}
      gap={ds.layout.groupGap}
      header={<DSStackHeader onBack={back} title="Publicação" />}
      overlay={
        post.data ? (
          <>
            <CommentsSheet post={commentsOpen ? post.data : null} onClose={() => setCommentsOpen(false)} />
            <PostMenuSheet post={menuOpen ? post.data : null} onClose={() => setMenuOpen(false)} />
          </>
        ) : null
      }>
      {post.isPending ? <ActivityIndicator color={c.text.secondary} /> : null}
      {post.isError ? (
        <EmptyState icon="visibility-off" title="Publicação indisponível" message="Esta publicação não existe mais ou não está visível para você." />
      ) : null}
      {post.data ? <PostCard post={post.data} onComment={() => setCommentsOpen(true)} onMore={() => setMenuOpen(true)} /> : null}
    </DSScreen>
  );
}
