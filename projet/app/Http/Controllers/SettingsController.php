<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function getClub()
    {
        $settings = [
            'club_name' => Setting::get('club_name', 'RZAMA FC'),
            'club_founded' => Setting::get('club_founded', '2010'),
            'club_city' => Setting::get('club_city', 'Agadir'),
            'club_email' => Setting::get('club_email', 'contact@rzama-fc.com'),
            'club_phone' => Setting::get('club_phone', '+212 6 00 00 00 00'),
            'club_address' => Setting::get('club_address', 'Rue du Stade, Agadir'),
            'club_description' => Setting::get('club_description', 'Club de football professionnel basé à Agadir.'),
            'club_logo' => Setting::get('club_logo', null),
        ];

        return response()->json([
            'success' => true,
            'data' => $settings
        ]);
    }

    public function saveClub(Request $request)
    {
        $fields = [
            'club_name',
            'club_founded', 
            'club_city',
            'club_email',
            'club_phone',
            'club_address',
            'club_description',
            'club_logo'
        ];

        foreach ($fields as $field) {
            $value = $request->input($field);
            Setting::set($field, $value);
        }

        return response()->json([
            'success' => true,
            'message' => 'Settings saved successfully'
        ]);
    }
}
