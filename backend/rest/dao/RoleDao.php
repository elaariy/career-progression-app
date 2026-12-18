<?php

require_once __DIR__ . '/BaseDao.php';

class RoleDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('roles', ['name', 'description']);
    }
    
    public function get_by_name(string $name)
    {
        return $this->query_unique(
            'SELECT * FROM roles WHERE name = :name',
            ['name' => $name]
        );
    }
}