import React from 'react';
import { Appbar } from 'react-native-paper';

export default function AppHeader({ title, subtitle, navigation, actions = [] }) {
  return (
    <Appbar.Header>
      {navigation && navigation.canGoBack && <Appbar.BackAction onPress={navigation.goBack} />}
      <Appbar.Content title={title} subtitle={subtitle} />
      {actions.map((a) => <Appbar.Action key={a.icon} icon={a.icon} onPress={a.onPress} />)}
    </Appbar.Header>
  );
}
