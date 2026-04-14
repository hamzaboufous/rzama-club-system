import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from '../api/axios';

const SettingsContext = createContext({});

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    club_name: 'RZAMA FC',
    club_logo: null,
    club_email: 'contact@rzama-fc.com',
    club_phone: '+212 6 00 00 00 00',
    club_address: 'Rue du Stade, Agadir',
    club_description: 'Club de football professionnel basé à Agadir.',
    club_city: 'Agadir',
    club_founded: '2010',
  });

  useEffect(() => {
    axios.get('/admin/settings/club', {
      headers: { Authorization: 'Bearer ' + localStorage.getItem('token') }
    })
    .then(res => {
      if (res.data?.data) setSettings(res.data.data);
    })
    .catch(() => {});
  }, []);

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
export default SettingsContext;
