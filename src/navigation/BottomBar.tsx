import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Explore from '@screens/tabs/Explore';
import Polls from '@screens/tabs/Polls';
import Events from '@screens/tabs/Events';
import Listing from '@screens/tabs/Listing';
import More from '@screens/tabs/More';
import BottomNav from './BottomNav';
import { API_URL } from '@features/apiConfig';
import { screenHeight } from '@constants/Scaling';

const Tab = createBottomTabNavigator();

const componentMap = {
  Polls,
  Events,
  Explore,
  Listing,
  More,
};

const BottomTabNavigator = () => {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}maincategories`);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const { data } = await response.json();

        const orderedCategories: any = [];
        const categoryNames = ['Events', 'Explore', 'Listing'];

        categoryNames?.forEach(name => {
          const category = data.find((cat: any) => cat.name === name);
          if (category) {
            orderedCategories.push(category);
          }
        });

        data?.forEach((category: any) => {
          if (!categoryNames.includes(category.name)) {
            orderedCategories.push(category);
          }
        });

        setCategories(orderedCategories?.slice(0, 3));
      } catch (error: any) {
      } finally {
      }
    };

    fetchCategories();
  }, []);

  const centerTabName = 'Explore';
  const filteredCategories = categories.filter(
    (cat: any) => cat?.name !== centerTabName,
  );
  /* console.log(screenHeight); */
  return (
    <Tab.Navigator
      initialRouteName={centerTabName}
      screenOptions={{ headerShown: false, tabBarHideOnKeyboard: true }}
      tabBar={props => <BottomNav {...props} />}
    >
      <Tab.Screen name="Polls" component={Polls} />

      {categories?.length > 0 ? (
        categories?.map((category: any) => {
          // @ts-ignore
          const Component = componentMap[category?.name] || Explore;
          return (
            <Tab.Screen
              key={category?.id}
              name={category?.name}
              component={Component}
            />
          );
        })
      ) : (
        <>
          <Tab.Screen name="Events" component={Events} />
          <Tab.Screen name="Explore" component={Explore} />
          <Tab.Screen name="Listing" component={Listing} />
        </>
      )}
      <Tab.Screen name="More" component={More} />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
