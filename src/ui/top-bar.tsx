import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Avatar, BrandMark, DSText, Icon, Press, useDS } from './inoveo';
import { wide } from './inoveo/tokens';
import type { TabAction, TabItem } from './tab-bar';

/**
 * Menu do topo em tela larga (web; design "Versão web" do canvas): a dock sobe, com os nomes escritos, entre a marca
 * (que abre a primeira aba) e a ação com o avatar. São as mesmas abas e rotas da `TabBar`; `below` fica sob o menu
 * (mini barra da sessão).
 */
export function TopBar({
  items,
  action,
  avatar,
  below,
}: {
  items: TabItem[];
  action: TabAction;
  avatar: { initials: string; label: string; onPress: () => void };
  below?: ReactNode;
}) {
  const { c } = useDS();
  return (
    <View style={{ backgroundColor: c.background.primary }}>
      <View
        style={{
          width: '100%',
          maxWidth: wide.content,
          alignSelf: 'center',
          paddingHorizontal: wide.margin,
          paddingTop: 24,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}>
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <Press onPress={items[0]?.onPress} accessibilityRole="button" accessibilityLabel="INOVEO, ir para o Início" style={{ height: 44, justifyContent: 'center' }}>
            <BrandMark />
          </Press>
        </View>
        <View
          accessibilityRole="tablist"
          style={{ flexDirection: 'row', gap: 4, padding: 8, borderRadius: 32, backgroundColor: c.background.nav, boxShadow: c.layer.shadow || undefined }}>
          {items.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={tab.onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab.active }}
              style={{
                height: 48,
                paddingHorizontal: 18,
                borderRadius: 24,
                backgroundColor: tab.active ? c.text.primary : 'transparent',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
              }}>
              <Icon name={tab.icon} size={20} color={tab.active ? c.background.primary : c.text.secondary} />
              <DSText variant={tab.active ? 'labelStrong' : 'label'} numberOfLines={1} style={{ color: tab.active ? c.background.primary : c.text.secondary }}>
                {tab.label}
              </DSText>
            </Pressable>
          ))}
        </View>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 10 }}>
          <Press
            onPress={action.onPress}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            style={{ height: 44, paddingLeft: 14, paddingRight: 18, borderRadius: 22, backgroundColor: c.layer.raised, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="add" size={18} color={c.text.primary} />
            <DSText variant="labelStrong">Publicar</DSText>
          </Press>
          <Press onPress={avatar.onPress} accessibilityRole="button" accessibilityLabel={avatar.label} pressedScale={0.94}>
            <Avatar initials={avatar.initials} size={44} tone="ink" />
          </Press>
        </View>
      </View>
      {below ? <View style={{ width: '100%', maxWidth: wide.reading, alignSelf: 'center' }}>{below}</View> : null}
    </View>
  );
}
