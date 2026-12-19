import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/auth';
import { DashboardScreen } from '../screens/dashboard';
import {
  CustomerDetailsScreen,
  CustomerFormScreen,
  CustomerListScreen,
} from '../screens/customers';

import {
  CreateOrderScreen,
  OrderDetailsScreen,
  OrderListScreen,
  OrderStatusScreen,
} from '../screens/orders';
import { PaymentUnavailableScreen } from '../screens/payments';
import { ReportsScreen } from '../screens/reports';
import { useAuth } from '../context/AuthContext';

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const DashboardStack = createNativeStackNavigator();
const CustomerStack = createNativeStackNavigator();
const OrderStack = createNativeStackNavigator();
const ReportStack = createNativeStackNavigator();
const PaymentStack = createNativeStackNavigator();

function DashboardNavigator() {
  return (
    <DashboardStack.Navigator>
      <DashboardStack.Screen name="Dashboard" options={{ title: 'Dashboard' }}>
        {({ navigation }) => (
          <DashboardScreen
            onAddCustomer={() =>
              navigation.navigate('Customers', {
                screen: 'CustomerForm',
              })
            }
            onCreateOrder={() =>
              navigation.navigate('Orders', {
                screen: 'CreateOrder',
              })
            }
            onViewOrder={(orderId) =>
              navigation.navigate('Orders', {
                screen: 'OrderDetails',
                params: { orderId },
              })
            }
            onViewOrders={() =>
              navigation.navigate('Orders', {
                screen: 'OrderList',
              })
            }
          />
        )}
      </DashboardStack.Screen>
    </DashboardStack.Navigator>
  );
}

function CustomersNavigator() {
  return (
    <CustomerStack.Navigator>
      <CustomerStack.Screen name="CustomerList" options={{ title: 'Customers' }}>
        {({ navigation }) => (
          <CustomerListScreen
            onAddCustomer={() => navigation.navigate('CustomerForm')}
            onViewCustomer={(customerId) =>
              navigation.navigate('CustomerDetails', { customerId })
            }
          />
        )}
      </CustomerStack.Screen>
      <CustomerStack.Screen
        name="CustomerDetails"
        options={{ title: 'Customer details' }}
      >
        {({ navigation, route }) => (
          <CustomerDetailsScreen
            customerId={route.params.customerId}
            onDeleted={() => navigation.goBack()}
            onEdit={(customerId) =>
              navigation.navigate('CustomerForm', { customerId })
            }
            onViewOrder={(orderId) =>
              navigation.navigate('Orders', {
                screen: 'OrderDetails',
                params: { orderId },
              })
            }
          />
        )}
      </CustomerStack.Screen>
      <CustomerStack.Screen
        name="CustomerForm"
        options={({ route }) => ({
          title: route.params?.customerId ? 'Edit customer' : 'Add customer',
        })}
      >
        {({ navigation, route }) => (
          <CustomerFormScreen
            customerId={route.params?.customerId}
            onSaved={() => navigation.goBack()}
          />
        )}
      </CustomerStack.Screen>
    </CustomerStack.Navigator>
  );
}

function OrdersNavigator() {
  return (
    <OrderStack.Navigator>
      <OrderStack.Screen name="OrderList" options={{ title: 'Orders' }}>
        {({ navigation }) => (
          <OrderListScreen
            onCreateOrder={() => navigation.navigate('CreateOrder')}
            onViewOrder={(orderId) =>
              navigation.navigate('OrderDetails', { orderId })
            }
          />
        )}
      </OrderStack.Screen>
      <OrderStack.Screen
        name="CreateOrder"
        options={{ title: 'Create order' }}
      >
        {({ navigation }) => (
          <CreateOrderScreen
            navigation={navigation}
            onCreated={() => {}}
          />
        )}
      </OrderStack.Screen>
      <OrderStack.Screen
        name="OrderDetails"
        options={{ title: 'Order details' }}
      >
        {({ navigation, route }) => (
          <OrderDetailsScreen
            navigation={navigation}
            onDeleted={() => navigation.goBack()}
            route={route}
          />
        )}
      </OrderStack.Screen>
      <OrderStack.Screen
        name="OrderStatus"
        options={{ title: 'Order status' }}
      >
        {({ route }) => <OrderStatusScreen route={route} />}
      </OrderStack.Screen>
    </OrderStack.Navigator>
  );
}

function ReportsNavigator() {
  return (
    <ReportStack.Navigator>
      <ReportStack.Screen name="Reports" options={{ title: 'Reports' }}>
        {() => <ReportsScreen />}
      </ReportStack.Screen>
    </ReportStack.Navigator>
  );
}

function PaymentsNavigator() {
  return (
    <PaymentStack.Navigator>
      <PaymentStack.Screen
        name="Payments"
        options={{ title: 'Payments' }}
      >
        {() => <PaymentUnavailableScreen />}
      </PaymentStack.Screen>
    </PaymentStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Dashboard" component={DashboardNavigator} />
      <Tab.Screen name="Customers" component={CustomersNavigator} />
      <Tab.Screen name="Orders" component={OrdersNavigator} />
      <Tab.Screen name="Reports" component={ReportsNavigator} />
      <Tab.Screen name="Payments" component={PaymentsNavigator} />
    </Tab.Navigator>
  );
}

function LoginRoute() {
  const auth = useAuth();
  return (
    <LoginScreen
      authUnavailable={auth.authUnavailable}
      onLogin={auth.login}
    />
  );
}

export default function AppNavigator() {
  const auth = useAuth();

  return (
    <NavigationContainer>
      <RootStack.Navigator
        initialRouteName={auth.authenticationRequired ? 'Login' : 'Main'}
      >
        <RootStack.Screen
          name="Login"
          component={LoginRoute}
          options={{ headerShown: false }}
        />
        <RootStack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
