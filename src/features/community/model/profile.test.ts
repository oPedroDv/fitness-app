import { closedNotice, commonRows, firstName, followButton, interestChips, notificationTarget, relationshipOf } from './profile';

describe('perfil de outra pessoa', () => {
  it('mostra o botão certo para cada relação', () => {
    expect(followButton('none', 'CLOSED', false)).toEqual({ label: 'Pedir para seguir', primary: true, action: 'follow' });
    expect(followButton('none', 'OPEN', false)?.label).toBe('Seguir');
    expect(followButton('pending', 'CLOSED', false)).toEqual({ label: 'Pedido enviado · Cancelar', primary: false, action: 'cancel' });
    expect(followButton('following', 'OPEN', false)).toEqual({ label: 'Seguindo', primary: false, action: 'unfollow' });
    expect(followButton('following', 'OPEN', true)).toEqual({ label: 'Bloqueada', primary: false, action: null });
    expect(followButton('self', 'OPEN', false)).toBeNull();
  });

  it('lê a relação do servidor e o primeiro nome', () => {
    expect(relationshipOf({ relationship: 'following' })).toBe('following');
    expect(relationshipOf({ relationship: 'outra' })).toBe('none');
    expect(relationshipOf(undefined)).toBe('none');
    expect(firstName('  Marina Costa ')).toBe('Marina');
    expect(firstName(undefined)).toBe('Esta pessoa');
  });

  it('lista os interesses na ordem objetivo, modalidades, nível', () => {
    expect(
      interestChips({
        interests: [
          { kind: 'LEVEL', value: 'INTERMEDIATE' },
          { kind: 'MODALITY', value: 'STRENGTH_TRAINING' },
          { kind: 'OBJECTIVE', value: 'BODY_RECOMPOSITION' },
        ],
      }),
    ).toEqual(['Recomposição corporal', 'Musculação', 'Intermediário']);
  });

  it('monta o que vocês têm em comum', () => {
    const rows = commonRows({
      interests: [{ kind: 'OBJECTIVE', value: 'BODY_RECOMPOSITION' }],
      common: { objective: true, modalities: ['RUNNING'], groups: [{ id: 'g1', name: 'Grupo Hipertrofia' }], challenges: [{ id: 'c1', title: '12 treinos em 4 semanas' }] },
    });
    expect(rows.map((r) => [r.title, r.sub])).toEqual([
      ['Mesmo objetivo', 'Recomposição corporal'],
      ['Mesma modalidade', 'Corrida'],
      ['Grupo Hipertrofia', 'Vocês dois são membros'],
      ['12 treinos em 4 semanas', 'Desafio de que vocês participam'],
    ]);
    expect(rows[0].highlight).toBe(true);
    expect(rows[2].groupId).toBe('g1');
    expect(commonRows({ common: { objective: false, modalities: [], groups: [], challenges: [] } })).toEqual([]);
  });

  it('avisa sobre o perfil fechado só para quem ainda não segue', () => {
    expect(closedNotice({ visibility: 'CLOSED', canSeeFollowersPosts: false, name: 'Marina Costa' })).toBe(
      'Perfil fechado. As publicações para seguidores aparecem quando Marina aceitar seu pedido.',
    );
    expect(closedNotice({ visibility: 'CLOSED', canSeeFollowersPosts: true, name: 'Marina' })).toBeNull();
    expect(closedNotice({ visibility: 'OPEN', canSeeFollowersPosts: false, name: 'Marina' })).toBeNull();
  });

  it('leva cada notificação ao lugar certo', () => {
    expect(notificationTarget({ type: 'user_followed', actor: { id: 'a' } })).toEqual({ kind: 'profile', id: 'a' });
    expect(notificationTarget({ type: 'follow_accepted', actor: { id: 'b' } })).toEqual({ kind: 'profile', id: 'b' });
    expect(notificationTarget({ type: 'follow_requested', actor: { id: 'c' } })).toEqual({ kind: 'requests' });
    expect(notificationTarget({ type: 'comment_helpful', postId: 'p' })).toEqual({ kind: 'post', id: 'p' });
    expect(notificationTarget({ type: 'challenge_completed' })).toBeNull();
  });
});
