<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Expedisi;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Expedisi\ExpedisiMaster;

class ExpedisiMasterController extends ServerMasterController
{
    protected string $modelClass = ExpedisiMaster::class;

    protected array $fields = [
        'em_expedisi_code', 'em_expedisi_name', 'em_expedisi_full_name', 'em_expedisi_type',
        'em_address1', 'em_address2', 'em_address3', 'em_address4', 'em_city',
        'em_phone', 'em_contact_person', 'em_email_name',
    ];

    protected array $searchable = ['em_expedisi_code', 'em_expedisi_name', 'em_expedisi_full_name', 'em_expedisi_type', 'em_city', 'em_phone', 'em_contact_person', 'em_email_name'];

    protected array $sortable = ['em_expedisi_code', 'em_expedisi_name', 'em_expedisi_full_name', 'em_expedisi_type', 'em_city', 'created_at'];

    protected array $uniqueKey = ['em_expedisi_code'];

    protected array $rules = [
        'em_expedisi_code' => ['required', 'string', 'max:25'],
        'em_expedisi_name' => ['nullable', 'string', 'max:50'],
        'em_expedisi_full_name' => ['nullable', 'string', 'max:255'],
        'em_expedisi_type' => ['nullable', 'string', 'max:20'],
        'em_address1' => ['nullable', 'string', 'max:100'],
        'em_address2' => ['nullable', 'string', 'max:100'],
        'em_address3' => ['nullable', 'string', 'max:100'],
        'em_address4' => ['nullable', 'string', 'max:100'],
        'em_city' => ['nullable', 'string', 'max:50'],
        'em_phone' => ['nullable', 'string', 'max:50'],
        'em_contact_person' => ['nullable', 'string', 'max:50'],
        'em_email_name' => ['nullable', 'email', 'max:50'],
    ];
}
