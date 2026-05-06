import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import CreateOrderScreen from '../screens/CreateOrderScreen';
import EditOrderScreen from '../screens/EditOrderScreen';
import OrderDetailScreen from '../screens/OrderDetailScreen';
import OrderListScreen from '../screens/OrderListScreen';
import { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="OrderList">
        <Stack.Screen
          name="OrderList"
          component={OrderListScreen}
          options={{ title: 'Orders' }}
        />
        <Stack.Screen
          name="OrderDetail"
          component={OrderDetailScreen}
          options={{ title: 'Order Detail' }}
        />
        <Stack.Screen
          name="CreateOrder"
          component={CreateOrderScreen}
          options={{ title: 'New Order' }}
        />
        <Stack.Screen
          name="EditOrder"
          component={EditOrderScreen}
          options={{ title: 'Edit Order' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
